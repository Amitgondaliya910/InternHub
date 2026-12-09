export const getNotificationStyle = (message = '', type = '') => {
  const text = message.toLowerCase();
  
  if (text.includes('applied')) {
    return { icon: 'bi-send', colorClass: 'icon-blue' };
  }
  if (text.includes('under review') || text.includes('pending') || text.includes('reviewed')) {
    return { icon: 'bi-hourglass-split', colorClass: 'icon-purple' };
  }
  if (text.includes('shortlisted')) {
    return { icon: 'bi-star', colorClass: 'icon-yellow' };
  }
  if (text.includes('accepted') || text.includes('confirmed joining') || text.includes('confirmed')) {
    return { icon: 'bi-check-circle', colorClass: 'icon-green' };
  }
  if (text.includes('rejected') || text.includes('withdrawn')) {
    return { icon: 'bi-x-circle', colorClass: 'text-danger bg-danger bg-opacity-10' };
  }
  if (text.includes('interview')) {
    return { icon: 'bi-calendar-check', colorClass: 'icon-blue' };
  }
  if (text.includes('joining details')) {
    return { icon: 'bi-envelope-paper', colorClass: 'icon-purple' };
  }
  if (text.includes('task') || text.includes('submitted')) {
    return { icon: 'bi-clipboard-check', colorClass: 'icon-yellow' };
  }
  if (text.includes('posted') || text.includes('new role') || type === 'new_internship') {
    return { icon: 'bi-briefcase', colorClass: 'icon-green' };
  }
  if (text.includes('closing in') || text.includes('deadline')) {
    return { icon: 'bi-alarm', colorClass: 'icon-yellow' };
  }

  // Generic fallback for any other notifications
  return { icon: 'bi-bell', colorClass: 'icon-blue' };
};

export const getNotificationLink = (notif, role = 'student') => {
  if (!notif) return '#';
  const text = (notif.message || '').toLowerCase();
  const title = (notif.title || '').toLowerCase();

  if (role === 'student') {
    if (
      notif.type === 'new_internship' ||
      title.includes('deadline') ||
      title.includes('expiring') ||
      text.includes('closing in')
    ) {
      return notif.relatedId ? `/internships/${notif.relatedId}` : '/student/internships';
    }
    if (
      notif.type === 'application_status' ||
      title.includes('task') ||
      text.includes('application') ||
      text.includes('task') ||
      text.includes('joining')
    ) {
      return '/student/applications';
    }
    return '/student/dashboard';
  }

  if (role === 'company') {
    if (text.includes('application') || text.includes('task') || text.includes('joining')) {
      return '/company/applicants';
    }
    return '/company/dashboard';
  }

  return '#';
};
