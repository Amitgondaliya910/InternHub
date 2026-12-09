const cron = require('node-cron');
const Internship = require('../models/Internship');

const checkAndExpireInternships = async () => {
  console.log('--- CRON JOB: Checking for expired internships ---');
  
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find all active internships (Posted or Full) where the deadline has passed
    // and update their status to 'Expired'
    const result = await Internship.updateMany(
      { 
        status: { $in: ['Posted', 'Full'] }, 
        applicationDeadline: { $lt: today } 
      },
      { 
        $set: { 
          status: 'Expired',
          hiringBadge: 'Applications Closed' // Optional UI enhancement
        } 
      }
    );
    
    if (result.modifiedCount > 0) {
      console.log(`[Success] CRON updated ${result.modifiedCount} internships to 'Expired'.`);
    } else {
      console.log(`[Info] No internships were expired today.`);
    }

  } catch (error) {
    console.error('CRON Error (Internship Expiry):', error);
  }
};

// Schedule a daily task to run at midnight (00:00) server time
// Format: 'minute hour day-of-month month day-of-week'
cron.schedule('0 0 * * *', checkAndExpireInternships);

// Also run once shortly after server startup to catch any deadlines missed while server was offline
setTimeout(checkAndExpireInternships, 5000);
