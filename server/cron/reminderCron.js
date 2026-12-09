const cron = require('node-cron');
const Internship = require('../models/Internship');
const Task = require('../models/Task');
const StudentProfile = require('../models/StudentProfile');
const Notification = require('../models/Notification');
const Application = require('../models/Application');
const User = require('../models/User');

/**
 * Creates a notification only if a matching one does not already exist
 * (optionally scoped to notifications created on or after `since`).
 */
const createNotificationIfNotExists = async ({
  user,
  title,
  message,
  type,
  relatedId,
  since,
  matchMessage = false
}) => {
  const query = { user, title, relatedId };
  if (matchMessage) {
    query.message = message;
  }
  if (since) {
    query.createdAt = { $gte: since };
  }

  const existing = await Notification.exists(query);
  if (existing) {
    return false;
  }

  await Notification.create({ user, title, message, type, relatedId });
  return true;
};

/**
 * Sends daily reminders (saved internship deadlines, pending tasks) and
 * skill-matching alerts without creating duplicate notifications.
 */
const runRemindersAndSkillMatching = async () => {
  console.log('--- CRON JOB: Running Reminders & Skill Matching ---');
  
  try {
    const today = new Date();
    const startOfToday = new Date(today);
    startOfToday.setHours(0, 0, 0, 0);
    
    // Get active user IDs to ensure we don't notify blocked users or promote blocked companies
    const activeUsers = await User.find({ status: 'active' }).select('_id role');
    const activeStudentIds = new Set(
      activeUsers.filter(u => u.role === 'student').map(u => u._id.toString())
    );
    const activeCompanyIds = Array.from(
      new Set(activeUsers.filter(u => u.role === 'company').map(u => u._id))
    );

    // -----------------------------------------------------------------
    // 1. Internship Deadline Reminder (For Saved Internships)
    // -----------------------------------------------------------------
    const threeDaysFromNow = new Date();
    threeDaysFromNow.setDate(today.getDate() + 3);
    
    const startOfTarget = new Date(threeDaysFromNow);
    startOfTarget.setHours(0, 0, 0, 0);
    const endOfTarget = new Date(threeDaysFromNow);
    endOfTarget.setHours(23, 59, 59, 999);

    const expiringInternships = await Internship.find({
      status: 'Posted',
      company: { $in: activeCompanyIds },
      applicationDeadline: { $gte: startOfTarget, $lte: endOfTarget }
    });

    let deadlineRemindersSent = 0;
    for (const internship of expiringInternships) {
      const students = await StudentProfile.find({ savedInternships: internship._id });
      const existingApps = await Application.find({ internship: internship._id }).select('student');
      const appliedStudentIds = new Set(existingApps.map(a => a.student.toString()));

      for (const student of students) {
        const studentUserId = student.user.toString();
        if (!activeStudentIds.has(studentUserId)) continue;
        if (appliedStudentIds.has(studentUserId)) continue; // Skip if already applied

        const created = await createNotificationIfNotExists({
          user: student.user,
          title: 'Deadline Approaching',
          message: `The internship '${internship.title}' you saved is closing in 3 days. Apply now!`,
          type: 'system',
          relatedId: internship._id,
          since: startOfToday
        });
        if (created) deadlineRemindersSent++;
      }
    }

    // -----------------------------------------------------------------
    // 2. Pending Task Reminder
    // -----------------------------------------------------------------
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(today.getDate() - 3);
    
    const startOfThreeDaysAgo = new Date(threeDaysAgo);
    startOfThreeDaysAgo.setHours(0, 0, 0, 0);
    const endOfThreeDaysAgo = new Date(threeDaysAgo);
    endOfThreeDaysAgo.setHours(23, 59, 59, 999);

    const pendingTasks = await Task.find({
      status: 'Assigned',
      assignedAt: { $gte: startOfThreeDaysAgo, $lte: endOfThreeDaysAgo }
    });

    let taskRemindersSent = 0;
    for (const task of pendingTasks) {
      if (!activeStudentIds.has(task.student.toString())) continue;
      const created = await createNotificationIfNotExists({
        user: task.student,
        title: 'Pending Task Reminder',
        message: `You have an incomplete task '${task.title}' that was assigned 3 days ago. Please submit it soon!`,
        type: 'system',
        relatedId: task.application,
        since: startOfToday,
        matchMessage: true
      });
      if (created) taskRemindersSent++;
    }

    // -----------------------------------------------------------------
    // 3. SKILL MATCHING (New Internships & Expiring Soon)
    // -----------------------------------------------------------------
    const allStudentsRaw = await StudentProfile.find({ skills: { $exists: true, $not: { $size: 0 } } });
    const allStudents = allStudentsRaw.filter(s => activeStudentIds.has(s.user.toString()));

    // A. New Internship Match (Created in the last 24 hours)
    const oneDayAgo = new Date();
    oneDayAgo.setDate(today.getDate() - 1);
    const newInternships = await Internship.find({
      status: 'Posted',
      company: { $in: activeCompanyIds },
      createdAt: { $gte: oneDayAgo }
    });

    let newMatchRemindersSent = 0;
    for (const internship of newInternships) {
      if (!internship.skills || internship.skills.length === 0) continue;
      const requiredSkills = internship.skills.map(s => s.toLowerCase().trim());
      
      const existingApps = await Application.find({ internship: internship._id }).select('student');
      const appliedStudentIds = new Set(existingApps.map(a => a.student.toString()));

      for (const student of allStudents) {
        if (appliedStudentIds.has(student.user.toString())) continue;
        const studentSkills = student.skills.map(s => s.toLowerCase().trim());
        const matchCount = studentSkills.filter(skill => requiredSkills.includes(skill)).length;
        
        // At least 1 matching skill
        if (matchCount >= 1) {
          const created = await createNotificationIfNotExists({
            user: student.user,
            title: 'New Matching Internship',
            message: `A new internship '${internship.title}' matching your skills was just posted. Check it out!`,
            type: 'new_internship',
            relatedId: internship._id
          });
          if (created) newMatchRemindersSent++;
        }
      }
    }

    // B. Expiring Soon Match (Not saved, but matches skills)
    let expiringMatchRemindersSent = 0;
    for (const internship of expiringInternships) {
      if (!internship.skills || internship.skills.length === 0) continue;
      const requiredSkills = internship.skills.map(s => s.toLowerCase().trim());
      
      const existingApps = await Application.find({ internship: internship._id }).select('student');
      const appliedStudentIds = new Set(existingApps.map(a => a.student.toString()));

      for (const student of allStudents) {
        if (appliedStudentIds.has(student.user.toString())) continue;
        // Skip if student already saved it (they got the reminder in step 1)
        if (student.savedInternships && student.savedInternships.some(id => id.toString() === internship._id.toString())) continue;

        const studentSkills = student.skills.map(s => s.toLowerCase().trim());
        const matchCount = studentSkills.filter(skill => requiredSkills.includes(skill)).length;
        
        if (matchCount >= 1) {
          const created = await createNotificationIfNotExists({
            user: student.user,
            title: 'Expiring Soon (Skill Match)',
            message: `An internship matching your skills ('${internship.title}') is closing in 3 days. Apply before it's too late!`,
            type: 'system',
            relatedId: internship._id,
            since: startOfToday
          });
          if (created) expiringMatchRemindersSent++;
        }
      }
    }

    console.log(`[Success] CRON Completed. Alerts Sent -> Deadlines: ${deadlineRemindersSent} | Tasks: ${taskRemindersSent} | New Matches: ${newMatchRemindersSent} | Expiring Matches: ${expiringMatchRemindersSent}`);
  } catch (error) {
    console.error('CRON Error (Reminders):', error);
  }
};

// Schedule to run every day at 8:00 AM (server time)
cron.schedule('0 8 * * *', runRemindersAndSkillMatching);

// Also run once shortly after server startup to catch reminders missed while server was offline
setTimeout(runRemindersAndSkillMatching, 5000);
