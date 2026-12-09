import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api/auth';

// Helper function to extract errors from Axios responses
const handleError = (error) => {
  if (error.response && error.response.data) {
    const data = error.response.data;
    // If the backend returns validation errors (array) or a general message (string)
    const errorMsg = data.errors 
      ? data.errors.map(e => e.msg).join(', ') 
      : data.message || 'Something went wrong';
    throw new Error(errorMsg);
  }
  // Fallback for network issues (e.g. server is down)
  throw new Error('Network error. Please make sure the server is running.');
};

/**
 * Registers a new Student user.
 * Sends student data (name, email, password) to create a basic account.
 * @param {Object} studentData - The student's registration details
 * @returns {Promise<Object>} The server response containing a JWT token
 */
export const registerStudentAPI = async (studentData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/register/student`, studentData);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/**
 * Registers a new Company user.
 * Creates an employer account allowing them to post internships.
 * @param {Object} companyData - The company's registration details
 * @returns {Promise<Object>} The server response containing a JWT token
 */
export const registerCompanyAPI = async (companyData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/register/company`, companyData);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/**
 * Authenticates a user (Student or Company).
 * Validates credentials and returns a secure token for subsequent requests.
 * @param {Object} credentials - The user's email and password
 * @returns {Promise<Object>} The server response containing user info and token
 */
export const loginUserAPI = async (credentials) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, credentials);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const forgotPasswordAPI = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/forgot-password`, data);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Complete Student Profile
export const completeStudentProfileAPI = async (formData, token) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/complete-profile/student`,
      formData,
      { 
        headers: { 
          'x-auth-token': token,
          'Content-Type': 'multipart/form-data'
        } 
      }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Complete Company Profile
export const completeCompanyProfileAPI = async (formData, token) => {
  try {
    const response = await axios.put(
      `${API_BASE_URL}/complete-profile/company`,
      formData,
      { 
        headers: { 
          'x-auth-token': token,
          'Content-Type': 'multipart/form-data'
        } 
      }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};


// --- Internship API ---

const INTERNSHIP_API_URL = 'http://localhost:5001/api/internships';

/**
 * Fetches all internships posted by the currently authenticated company.
 * Used on the Company Dashboard and My Internships pages.
 * @param {string} token - The company's authentication token
 * @param {Object} [params] - Optional query parameters for filtering/sorting
 * @returns {Promise<Object>} List of company's internships
 */
export const getCompanyInternshipsAPI = async (token, params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${INTERNSHIP_API_URL}/company${queryString ? `?${queryString}` : ''}`;
    const response = await axios.get(url, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Update Internship Status
export const updateInternshipStatusAPI = async (id, status, token, applicationDeadline = null, openings = null) => {
  try {
    const payload = { status };
    if (applicationDeadline) {
      payload.applicationDeadline = applicationDeadline;
    }
    if (openings !== null && openings !== undefined) {
      payload.openings = openings;
    }
    const response = await axios.put(
      `${INTERNSHIP_API_URL}/${id}/status`,
      payload,
      { headers: { 'x-auth-token': token } }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Extend Internship Deadline
export const extendInternshipDeadlineAPI = async (id, deadline, token) => {
  try {
    const response = await axios.put(
      `${INTERNSHIP_API_URL}/${id}/extend`,
      { deadline },
      { headers: { 'x-auth-token': token } }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Delete Internship
export const deleteInternshipAPI = async (id, token) => {
  try {
    const response = await axios.delete(`${INTERNSHIP_API_URL}/${id}`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Get Single Internship by ID
export const getInternshipByIdAPI = async (id, token) => {
  try {
    const response = await axios.get(`${INTERNSHIP_API_URL}/${id}`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// Update Entire Internship
export const updateInternshipAPI = async (id, internshipData, token) => {
  try {
    const response = await axios.put(`${INTERNSHIP_API_URL}/${id}`, internshipData, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// --- Public Internships API ---

/**
 * Fetches all publicly visible (Posted) internships.
 * Used on the main Internships search page for students.
 * @param {Object} [params] - Optional search, category, or filter parameters
 * @returns {Promise<Object>} List of available public internships
 */
export const getPublicInternshipsAPI = async (params = {}) => {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `${INTERNSHIP_API_URL}${queryString ? `?${queryString}` : ''}`;
    const response = await axios.get(url);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getFeaturedInternshipsAPI = async () => {
  try {
    const response = await axios.get(`${INTERNSHIP_API_URL}/featured`);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getSimilarInternshipsAPI = async (id) => {
  try {
    const response = await axios.get(`${INTERNSHIP_API_URL}/${id}/similar`);
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// --- Notifications API ---
const NOTIFICATION_API_URL = 'http://localhost:5001/api/notifications';

export const getNotificationsAPI = async (token) => {
  try {
    const response = await axios.get(NOTIFICATION_API_URL, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const markNotificationsReadAPI = async (token) => {
  try {
    const response = await axios.put(`${NOTIFICATION_API_URL}/read`, {}, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getConversationsAPI = async (token) => {
  try {
    const response = await axios.get('http://localhost:5001/api/messages/conversations', {
      headers: { Authorization: `Bearer ${token}` }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// --- Student API ---

const STUDENT_API_URL = 'http://localhost:5001/api/student';

export const getMyProfileAPI = async (token) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/profile/me`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getStudentDashboardStatsAPI = async (token, days = 7) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/dashboard-stats?days=${days}`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const toggleSaveInternshipAPI = async (id, token) => {
  try {
    const response = await axios.post(
      `${STUDENT_API_URL}/internships/${id}/save`,
      {},
      { headers: { 'x-auth-token': token } }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};  

/**
 * Submits an application for a specific internship on behalf of a student.
 * Validates that the student has a resume and hasn't already applied.
 * @param {string} id - The ID of the internship being applied for
 * @param {string} token - The student's authentication token
 * @returns {Promise<Object>} Success message confirming the application
 */
export const applyForInternshipAPI = async (id, token) => {
  try {
    const response = await axios.post(
      `${STUDENT_API_URL}/internships/${id}/apply`,
      {},
      { headers: { 'x-auth-token': token } }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

// --- Company API ---
const COMPANY_API_URL = 'http://localhost:5001/api/company';

export const getMyCompanyProfileAPI = async (token) => {
  try {
    const response = await axios.get(`${COMPANY_API_URL}/profile/me`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getSavedInternshipsAPI = async (token) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/internships/saved`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getAppliedInternshipsAPI = async (token) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/internships/applied`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getRecommendedInternshipsAPI = async (token) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/internships/recommended`, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const uploadResumeAPI = async (formData, token) => {
  try {
    const response = await axios.post(
      `${STUDENT_API_URL}/resume`,
      formData,
      { 
        headers: { 
          'x-auth-token': token,
          'Content-Type': 'multipart/form-data'
        } 
      }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const deleteResumeAPI = async (token) => {
  try {
    const response = await axios.delete(
      `${STUDENT_API_URL}/resume`,
      { headers: { 'x-auth-token': token } }
    );
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/**
 * Fetches the complete history of applications made by the authenticated student.
 * Used to populate the "My Applications" dashboard with real-time status updates.
 * @param {string} token - The student's authentication token
 * @returns {Promise<Object>} List of the student's detailed applications
 */
export const getStudentApplicationsAPI = async (token) => {
  try {
    const response = await axios.get(`${STUDENT_API_URL}/applications`, {
      headers: { 'x-auth-token': token }
    }); 
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

/**
 * Allows a student to withdraw an active internship application.
 * Changes the application status to 'Withdrawn'. Cannot be used if already accepted/rejected.
 * @param {string} id - The ID of the application to withdraw from
 * @param {string} token - The student's authentication token
 * @returns {Promise<Object>} Success confirmation of withdrawal
 */
export const withdrawApplicationAPI = async (id, token) => {
  try {
    const response = await axios.put(`${STUDENT_API_URL}/applications/${id}/withdraw`, {}, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};

export const getCompanyProfileByIdAPI = async (id, token) => {
  try {
    const headers = token ? { 'x-auth-token': token } : {};
    const response = await axios.get(`${COMPANY_API_URL}/profile/${id}`, { headers });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};  

export const changePasswordAPI = async (currentPassword, newPassword, token) => {
  try {
    const response = await axios.put(`${API_BASE_URL}/change-password`, {
      currentPassword,
      newPassword
    }, {
      headers: { 'x-auth-token': token }
    });
    return response.data;
  } catch (error) {
    return handleError(error);
  }
};
