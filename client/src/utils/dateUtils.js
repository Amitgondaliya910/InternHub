export const formatCompanyDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth() && date.getFullYear() === yesterday.getFullYear();

  if (diffMins < 5) return 'Just now';
  if (diffMins < 60) return `${diffMins} min ago`;
  if (isToday) return `${diffHours} hours ago`;
  if (isYesterday) return 'Yesterday';
  
  // Older
  return `on ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
};

export const formatStudentDate = (dateString, status) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  
  const isToday = date.getDate() === now.getDate() && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const isYesterday = date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth() && date.getFullYear() === yesterday.getFullYear();

  let timeString = '';
  
  if (isToday) {
    if (diffMins < 5) {
      timeString = 'Today';
    } else if (diffMins < 60) {
      const timeFormatter = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: 'numeric', hour12: true });
      timeString = `Today • ${timeFormatter.format(date)}`;
    } else {
      timeString = 'Today';
    }
  } else if (isYesterday) {
    timeString = 'Yesterday';
  } else {
    timeString = `on ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  }
  
  // Handle prefix based on status
  let prefix = 'Applied';
  if (status === 'Shortlisted') prefix = 'Shortlisted';
  if (status === 'Accepted') prefix = 'Accepted';
  if (status === 'Rejected') prefix = 'Rejected';
  if (status === 'Withdrawn') prefix = 'Withdrawn';
  
  return `${prefix} ${timeString}`;
};
