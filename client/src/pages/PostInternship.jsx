import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import Footer from '../components/Footer';
import '../styles/PostInternship.css';

const PostInternship = () => {
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    internshipType: '',
    openings: '',
    experience: '',
    workType: '',
    location: '',
    duration: '',
    workingSchedule: '',
    stipendType: '',
    stipendAmount: '',
    applicationDeadline: '',
    perks: [],
    eligibleCourses: [],
    skills: ['React', 'JavaScript', 'Figma'],
    aboutInternship: '',
    responsibilities: '',
    hybridOnsiteDays: '',
    hybridRemoteDays: '',
    hybridScheType: 'Fixed'
  });

  const [currentStep, setCurrentStep] = useState(1);
  const [skillInput, setSkillInput] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [createdInternshipId, setCreatedInternshipId] = useState(null);
  const [draftSaved, setDraftSaved] = useState(false);
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [formSubmitError, setFormSubmitError] = useState(false);

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (formSubmitError) setFormSubmitError(false);
    
    if (name === 'stipendType' && value === 'unpaid') {
      setFormData(prev => ({ ...prev, [name]: value, stipendAmount: '' }));
      const amountInput = document.querySelector('input[name="stipendAmount"]');
      if (amountInput) amountInput.setCustomValidity('');
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }

    if (!touched[name]) setTouched(prev => ({ ...prev, [name]: true }));

    // Validations
    if (name === 'title') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Internship Title is required.");
        setErrors(prev => ({ ...prev, [name]: "Internship Title is required." }));
      } else if (!/^[a-zA-Z\s\-\.,&()0-9]+$/.test(value) || !/[a-zA-Z]/.test(value)) {
        e.target.setCustomValidity("Please enter a valid title (must contain letters, no special symbols).");
        setErrors(prev => ({ ...prev, [name]: "Please enter a valid title (must contain letters, no special symbols)." }));
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'category') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Category is required.");
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'internshipType' || name === 'experience' || name === 'workType' || name === 'workingSchedule' || name === 'stipendType') {
      if (!value) {
        const fieldNameMap = {
          internshipType: 'Internship Type',
          experience: 'Experience',
          workType: 'Work Type',
          workingSchedule: 'Working Schedule',
          stipendType: 'Stipend Type'
        };
        e.target.setCustomValidity(`${fieldNameMap[name]} is required.`);
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'location') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Location is required.");
        setErrors(prev => ({ ...prev, [name]: "Location is required." }));
      } else if (!/^[a-zA-Z\s,]+$/.test(value) || !/[a-zA-Z]/.test(value)) {
        e.target.setCustomValidity("Location name cannot contain numbers or special symbols.");
        setErrors(prev => ({ ...prev, [name]: "Location name cannot contain numbers or special symbols." }));
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'openings') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Number of openings is required.");
        setErrors(prev => ({ ...prev, [name]: "Number of openings is required." }));
      } else if (isNaN(value) || Number(value) < 1 || !Number.isInteger(Number(value))) {
        e.target.setCustomValidity("Must be a positive whole number.");
        setErrors(prev => ({ ...prev, [name]: "Must be a positive whole number." }));
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'stipendAmount') {
      const typeSelect = document.querySelector('select[name="stipendType"]');
      const typeVal = typeSelect ? typeSelect.value : formData.stipendType;
      if (typeVal !== 'unpaid') {
        if (!value || !value.trim() || isNaN(value) || Number(value) <= 0) {
          e.target.setCustomValidity("Please enter a valid positive number.");
        } else {
          e.target.setCustomValidity("");
        }
      } else {
        e.target.setCustomValidity("");
      }
    }

    if (name === 'applicationDeadline') {
      if (!value) {
        e.target.setCustomValidity("Application Deadline is required.");
      } else {
        const selectedDate = new Date(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selectedDate <= today) {
          e.target.setCustomValidity("Application deadline must be a future date.");
        } else {
          e.target.setCustomValidity("");
        }
      }
    }

    if (name === 'aboutInternship') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Please provide a detailed overview.");
        setErrors(prev => ({ ...prev, [name]: "Please provide a detailed overview." }));
      } else if (value.trim().length < 50) {
        e.target.setCustomValidity("Please provide a detailed overview (min 50 characters).");
        setErrors(prev => ({ ...prev, [name]: "Please provide a detailed overview (min 50 characters)." }));
      } else {
        e.target.setCustomValidity("");
        setErrors(prev => ({ ...prev, [name]: "" }));
      }
    }

    if (name === 'responsibilities') {
      if (!value || !value.trim()) {
        e.target.setCustomValidity("Please list the day-to-day tasks.");
        setErrors(prev => ({ ...prev, [name]: "Please list the day-to-day tasks." }));
      } else if (value.trim().length < 50) {
        e.target.setCustomValidity("Please list the responsibilities (min 50 characters).");
        setErrors(prev => ({ ...prev, [name]: "Please list the responsibilities (min 50 characters)." }));
      } else {
        e.target.setCustomValidity("");
        setErrors(prev => ({ ...prev, [name]: "" }));
      }
    }
  };

  const handleBlur = (e) => {
    setTouched(prev => ({ ...prev, [e.target.name]: true }));
    handleChange({ target: { name: e.target.name, value: e.target.value, setCustomValidity: (msg) => e.target.setCustomValidity(msg) } });
  };

  const handlePerkChange = (e) => {
    const { value, checked } = e.target;
    setFormData(prev => {
      const currentPerks = prev.perks || [];
      if (checked) {
        return { ...prev, perks: [...currentPerks, value] };
      } else {
        return { ...prev, perks: currentPerks.filter(p => p !== value) };
      }
    });
  };

  const handleCourseChange = (e) => {
    const { value, checked } = e.target;
    if (formSubmitError) setFormSubmitError(false);
    setFormData(prev => {
      const currentCourses = prev.eligibleCourses || [];
      if (checked) {
        setErrors(prevErrors => ({ ...prevErrors, eligibleCourses: "" }));
        return { ...prev, eligibleCourses: [...currentCourses, value] };
      } else {
        const newCourses = currentCourses.filter(c => c !== value);
        if (newCourses.length === 0 && currentStep === 3) {
          setErrors(prevErrors => ({ ...prevErrors, eligibleCourses: "Please select at least one eligible course." }));
        }
        return { ...prev, eligibleCourses: newCourses };
      }
    });
  };

  const handleTextareaKeydown = (e) => {
    const { name, value } = e.target;
    if (value.length >= 1000 && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      setErrors(prev => ({ ...prev, [name]: "Maximum 1000 characters allowed." }));
    }
  };

  const handleAddSkill = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const newSkill = skillInput.trim();
      if (!newSkill) return;

      if (!/^[a-zA-Z0-9\s\+#\.\-]+$/.test(newSkill) || !/[a-zA-Z]/.test(newSkill)) {
        setErrors(prev => ({ ...prev, skills: "Valid skill name required." }));
        return;
      }
      
      const skillExists = formData.skills.some(skill => skill.toLowerCase() === newSkill.toLowerCase());
      
      if (skillExists) {
        setErrors(prev => ({ ...prev, skills: "Skill already added" }));
      } else {
        if (formSubmitError) setFormSubmitError(false);
        setErrors(prev => ({ ...prev, skills: "" }));
        setFormData({ ...formData, skills: [...formData.skills, newSkill] });
      }
      setSkillInput('');
    }
  };

  const removeSkill = (skillToRemove) => {
    if (formSubmitError) setFormSubmitError(false);
    setFormData(prev => {
      const newSkills = prev.skills.filter(skill => skill !== skillToRemove);
      if (newSkills.length === 0 && currentStep === 3) {
        setErrors(prevErrors => ({ ...prevErrors, skills: "Please add at least one required skill." }));
      }
      return { ...prev, skills: newSkills };
    });
  };

  const addPopularSkill = (newSkill) => {
    const skillExists = formData.skills.some(skill => skill.toLowerCase() === newSkill.toLowerCase());
    if (skillExists) {
      setErrors(prev => ({ ...prev, skills: "Skill already added" }));
    } else {
      if (formSubmitError) setFormSubmitError(false);
      setErrors(prev => ({ ...prev, skills: "" }));
      setFormData({ ...formData, skills: [...formData.skills, newSkill] });
    }
  };

  const submitInternship = async (status) => {
    try {
      const payload = { ...formData, status };
      const token = localStorage.getItem("token") || "dummy-token";

      const url = createdInternshipId 
        ? `http://localhost:5001/api/internships/${createdInternshipId}` 
        : "http://localhost:5001/api/internships";
        
      const method = createdInternshipId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", "x-auth-token": token },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        if (!createdInternshipId && data.data && data.data._id) {
          setCreatedInternshipId(data.data._id);
        }

        if (status === 'Posted') {
          setShowSuccessModal(true);
        } else {
          setDraftSaved(true);
          setTimeout(() => setDraftSaved(false), 3000);
        }
      } else {
        alert(data.message || "Failed to save internship");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;

    // Trigger validation based on current step
    if (currentStep === 1) {
      setTouched(prev => ({ ...prev, title: true, category: true, internshipType: true, experience: true, openings: true }));
      ['title', 'category', 'internshipType', 'experience', 'openings'].forEach(name => {
        const input = form.querySelector(`[name="${name}"]`);
        if (input) handleChange({ target: input });
      });
    } else if (currentStep === 2) {
      setTouched(prev => ({ ...prev, workType: true, duration: true, applicationDeadline: true, stipendAmount: true, workingSchedule: true, stipendType: true, location: true }));
      ['workType', 'duration', 'applicationDeadline', 'stipendAmount', 'workingSchedule', 'stipendType', 'location'].forEach(name => {
        const input = form.querySelector(`[name="${name}"]`);
        if (input) handleChange({ target: input });
      });
    } else if (currentStep === 3) {
      setTouched(prev => ({ ...prev, aboutInternship: true, responsibilities: true, eligibleCourses: true, skills: true }));
      ['aboutInternship', 'responsibilities'].forEach(name => {
        const input = form.querySelector(`[name="${name}"]`);
        if (input) handleChange({ target: input });
      });
      
      let hasArrayError = false;
      if (formData.eligibleCourses.length === 0) {
        setErrors(prev => ({ ...prev, eligibleCourses: "Please select at least one eligible course." }));
        hasArrayError = true;
      } else {
        setErrors(prev => ({ ...prev, eligibleCourses: "" }));
      }
      
      if (formData.skills.length === 0) {
        setErrors(prev => ({ ...prev, skills: "Please add at least one required skill." }));
        hasArrayError = true;
      } else {
        setErrors(prev => ({ ...prev, skills: "" }));
      }
      
      if (!form.checkValidity() || hasArrayError) {
        setFormSubmitError(true);
        return;
      }
    }

    if (currentStep < 3) {
      if (!form.checkValidity()) {
        setFormSubmitError(true);
        return;
      }
      setFormSubmitError(false);
      setCurrentStep(prev => prev + 1);
    } else {
      setFormSubmitError(false);
      submitInternship('Posted');
    }
  };

  const handleSaveDraft = () => {
    submitInternship('Draft');
  };

  return (
    <>
      <div className="post-internship-container pb-5">
        <div className="container pt-4 pt-lg-5">
          {/* Header */}
          <div className="row justify-content-center mb-4">
            <div className="col-12 w-100 form-container-max">
              <Link to="/company/dashboard" className="btn btn-sm bg-white text-secondary fw-semibold rounded-pill px-4 py-2 mb-4 shadow-sm border btn-back hover-shadow">
                <i className="bi bi-arrow-left me-2"></i> Back to Dashboard
              </Link>
              <h1 className="fw-bold mb-2 display-6 page-title-gradient">
                Post a New Internship
              </h1>
              <p className="text-secondary page-subtitle">Fill in the details below to attract the best talent for your company.</p>
            </div>
          </div>

          <div className="row justify-content-center">
            <div className="col-12 w-100 form-container-max">
              <div className="custom-card-shadow p-4 p-md-5 mb-4">

                {/* Progress Bar */}
                <div className="d-flex justify-content-center mb-5 pb-3">
                  <div className="d-flex justify-content-between align-items-start w-100 position-relative progress-bar-container">

                    {/* Background Line (Inactive) */}
                    <div className="position-absolute progress-line-bg"></div>

                    {/* Active Line Fill */}
                    <div className={`position-absolute progress-line-active ${currentStep === 1 ? 'width-step-1' : currentStep === 2 ? 'width-step-2' : 'width-step-3'}`}></div>

                    {/* Step 1 */}
                    <div className="d-flex flex-column align-items-center position-relative step-wrapper">
                      <div className={`step-indicator ${currentStep >= 1 ? 'step-active' : 'bg-light text-muted'}`}>1</div>
                      <span className={`mt-2 fw-semibold step-label ${currentStep >= 1 ? 'text-primary' : 'text-muted'}`}>Basic Information</span>
                    </div>

                    {/* Step 2 */}
                    <div className="d-flex flex-column align-items-center position-relative step-wrapper">
                      <div className={`step-indicator ${currentStep >= 2 ? 'step-active' : 'bg-light text-muted'}`}>2</div>
                      <span className={`mt-2 fw-semibold step-label ${currentStep >= 2 ? 'text-primary' : 'text-muted'}`}>Work Details</span>
                    </div>

                    {/* Step 3 */}
                    <div className="d-flex flex-column align-items-center position-relative step-wrapper">
                      <div className={`step-indicator ${currentStep >= 3 ? 'step-active' : 'bg-light text-muted'}`}>3</div>
                      <span className={`mt-2 fw-semibold step-label ${currentStep >= 3 ? 'text-primary' : 'text-muted'}`}>Requirements</span>
                    </div>

                  </div>
                </div>

                <form onSubmit={handleFormSubmit} noValidate>

                  {currentStep === 1 && (
                    <div className="row g-4 mb-4 animate-fade-in">
                      <div className="col-md-6">
                        <label className="form-label-custom">Internship Title <span className="text-danger">*</span></label>
                        <input name="title" value={formData.title} onChange={handleChange} onBlur={handleBlur} type="text" className={`form-control-custom w-100 ${touched.title ? 'user-touched' : ''}`} placeholder="e.g. Frontend Developer Intern" required />
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> {errors.title || "Internship Title is required."}
                        </div>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label-custom">Category / Field <span className="text-danger">*</span></label>
                        <select name="category" value={formData.category} onChange={handleChange} onBlur={handleBlur} className={`form-select-custom w-100 ${touched.category ? 'user-touched' : ''}`} required>
                          <option value="">Select a category</option>
                          <option value="Software Engineering">Software Engineering</option>
                          <option value="Web Development">Web Development</option>
                          <option value="Mobile App Development">Mobile App Development</option>
                          <option value="Data Science & Analytics">Data Science & Analytics</option>
                          <option value="Artificial Intelligence & Machine Learning">Artificial Intelligence & Machine Learning</option>
                          <option value="UI/UX Design">UI/UX Design</option>
                          <option value="Digital Marketing">Digital Marketing</option>
                          <option value="Business Development & Sales">Business Development & Sales</option>
                          <option value="Data Science">Data Science</option>
                          <option value="Content Writing">Content Writing</option>
                          <option value="Finance & Accounting">Finance & Accounting</option>
                          <option value="Other">Other</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Category is required.
                        </div>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label-custom">Internship Type <span className="text-danger">*</span></label>
                        <select name="internshipType" value={formData.internshipType} onChange={handleChange} onBlur={handleBlur} className={`form-select-custom w-100 ${touched.internshipType ? 'user-touched' : ''}`} required>
                          <option value="">Select Type</option>
                          <option value="full-time">Full-Time</option>
                          <option value="part-time">Part-Time</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Internship Type is required.
                        </div>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label-custom">Number of Openings <span className="text-danger">*</span></label>
                        <input name="openings" value={formData.openings} onChange={handleChange} onBlur={handleBlur} type="number" className={`form-control-custom w-100 ${touched.openings ? 'user-touched' : ''}`} placeholder="e.g. 5" min="1" required />
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> {errors.openings || "Number of openings is required."}
                        </div>
                      </div>
                      <div className="col-md-4">
                        <label className="form-label-custom">Experience Required <span className="text-danger">*</span></label>
                        <select name="experience" value={formData.experience} onChange={handleChange} onBlur={handleBlur} className={`form-select-custom w-100 ${touched.experience ? 'user-touched' : ''}`} required>
                          <option value="">Select Experience</option>
                          <option value="fresher">Fresher</option>
                          <option value="0-1">0-1 Years</option>
                          <option value="1-2">1-2 Years</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Experience is required.
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="row g-4 mb-4 animate-fade-in">
                      <div className="col-md-4">
                        <label className="form-label-custom">Work Type <span className="text-danger">*</span></label>
                        <select
                          name="workType"
                          className={`form-select-custom w-100 ${touched.workType ? 'user-touched' : ''}`}
                          required
                          value={formData.workType}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        >
                          <option value="">Select Work Type</option>
                          <option value="remote">Remote</option>
                          <option value="hybrid">Hybrid</option>
                          <option value="onsite">On-site</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Work Type is required.
                        </div>
                      </div>

                      {formData.workType !== 'remote' && formData.workType !== '' && (
                        <div className="col-md-4">
                          <label className="form-label-custom">Location <span className="text-danger">*</span></label>
                          <input name="location" value={formData.location} onChange={handleChange} onBlur={handleBlur} type="text" className={`form-control-custom w-100 ${touched.location ? 'user-touched' : ''}`} placeholder="e.g. Bangalore, India" required />
                          <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                            <i className="bi bi-exclamation-circle"></i> {errors.location || "Location is required."}
                          </div>
                        </div>
                      )}

                      {formData.workType === 'hybrid' && (
                        <>
                          <div className="col-md-4">
                            <label className="form-label-custom">Onsite Days/Week <span className="text-danger">*</span></label>
                            <input name="hybridOnsiteDays" value={formData.hybridOnsiteDays} onChange={handleChange} onBlur={handleBlur} type="number" min="1" max="5" className={`form-control-custom w-100 ${touched.hybridOnsiteDays ? 'user-touched' : ''}`} placeholder="e.g. 3" required />
                          </div>
                          <div className="col-md-4">
                            <label className="form-label-custom">Remote Days/Week <span className="text-danger">*</span></label>
                            <input name="hybridRemoteDays" value={formData.hybridRemoteDays} onChange={handleChange} onBlur={handleBlur} type="number" min="1" max="5" className={`form-control-custom w-100 ${touched.hybridRemoteDays ? 'user-touched' : ''}`} placeholder="e.g. 2" required />
                          </div>
                          <div className="col-md-4">
                            <label className="form-label-custom">Hybrid Schedule</label>
                            <select name="hybridScheType" value={formData.hybridScheType} onChange={handleChange} className="form-select-custom w-100">
                              <option value="Fixed">Fixed Days</option>
                              <option value="Flexible">Flexible Days</option>
                            </select>
                          </div>
                        </>
                      )}

                      <div className="col-md-4">
                        <label className="form-label-custom">Duration <span className="text-danger">*</span></label>
                        <select name="duration" value={formData.duration} onChange={handleChange} onBlur={handleBlur} className={`form-select-custom w-100 ${touched.duration ? 'user-touched' : ''}`} required>
                          <option value="">Select duration</option>
                          <option value="1">1 Month</option>
                          <option value="2">2 Months</option>
                          <option value="3">3 Months</option>
                          <option value="6">6 Months</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Duration is required.
                        </div>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label-custom">Working Schedule <span className="text-danger">*</span></label>
                        <select name="workingSchedule" value={formData.workingSchedule} onChange={handleChange} onBlur={handleBlur} className={`form-select-custom w-100 ${touched.workingSchedule ? 'user-touched' : ''}`} required>
                          <option value="">Select Schedule</option>
                          <option value="flexible">Flexible</option>
                          <option value="4">4 hrs/day</option>
                          <option value="6">6 hrs/day</option>
                          <option value="8">8 hrs/day</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Working Schedule is required.
                        </div>
                      </div>

                      <div className="col-md-4">
                        <label className="form-label-custom">Stipend Type <span className="text-danger">*</span></label>
                        <select
                          name="stipendType"
                          className={`form-select-custom w-100 ${touched.stipendType ? 'user-touched' : ''}`}
                          value={formData.stipendType}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          required
                        >
                          <option value="">Select Stipend Type</option>
                          <option value="paid">Paid</option>
                          <option value="unpaid">Unpaid</option>
                          <option value="performance">Performance Based</option>
                        </select>
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Stipend Type is required.
                        </div>
                      </div>

                      {formData.stipendType !== 'unpaid' && (
                        <div className="col-md-4">
                          <label className="form-label-custom">Stipend Amount <span className="text-danger">*</span></label>
                          <input name="stipendAmount" value={formData.stipendAmount} onChange={handleChange} onBlur={handleBlur} type="number" className={`form-control-custom w-100 ${touched.stipendAmount ? 'user-touched' : ''}`} placeholder="e.g. 15000" required={formData.stipendType === 'paid'} />
                          <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                            <i className="bi bi-exclamation-circle"></i> Please enter a valid positive number.
                          </div>
                        </div>
                      )}
                      <div className="col-md-4">
                        <label className="form-label-custom">Application Deadline <span className="text-danger">*</span></label>
                        <input name="applicationDeadline" value={formData.applicationDeadline} onChange={handleChange} onBlur={handleBlur} type="date" className={`form-control-custom w-100 ${touched.applicationDeadline ? 'user-touched' : ''}`} required />
                        <div className="invalid-feedback" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> Must be a valid future date.
                        </div>
                      </div>
                      <div className="col-12 mt-3">
                        <label className="form-label-custom mb-3">Perks & Opportunities</label>

                        <div className="row g-3">
                          <div className="col-md-6">
                            <div className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-white h-100 perk-card">
                              <span className="fw-medium text-dark perk-label">Certificate</span>
                              <div className="form-check m-0 p-0">
                                <input value="Certificate" checked={formData.perks.includes("Certificate")} onChange={handlePerkChange} className="form-check-input ms-0 mt-0 perk-checkbox" type="checkbox" />
                              </div>
                            </div>
                          </div>

                          <div className="col-md-6">
                            <div className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-white h-100 perk-card">
                              <span className="fw-medium text-dark perk-label">Letter of Recommendation</span>
                              <div className="form-check m-0 p-0">
                                <input value="Letter of Recommendation" checked={formData.perks.includes("Letter of Recommendation")} onChange={handlePerkChange} className="form-check-input ms-0 mt-0 perk-checkbox" type="checkbox" />
                              </div>
                            </div>
                          </div>

                          <div className="col-md-6">
                            <div className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-white h-100 perk-card">
                              <span className="fw-medium text-dark perk-label">PPO Opportunity</span>
                              <div className="form-check m-0 p-0">
                                <input value="PPO Opportunity" checked={formData.perks.includes("PPO Opportunity")} onChange={handlePerkChange} className="form-check-input ms-0 mt-0 perk-checkbox" type="checkbox" />
                              </div>
                            </div>
                          </div>

                          <div className="col-md-6">
                            <div className="d-flex align-items-center justify-content-between p-3 border rounded-3 bg-white h-100 perk-card">
                              <span className="fw-medium text-dark perk-label">5-Day Work Week</span>
                              <div className="form-check m-0 p-0">
                                <input value="5 Days Working" checked={formData.perks.includes("5 Days Working")} onChange={handlePerkChange} className="form-check-input ms-0 mt-0 perk-checkbox" type="checkbox" />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="row g-4 mb-4 animate-fade-in">
                      <div className="col-12">
                        <label className="form-label-custom mb-3">Eligible Courses <span className="text-danger">*</span></label>
                        <div className="d-flex flex-wrap gap-2">
                          {['B.Tech / B.E.', 'M.Tech / M.E.', 'BCA', 'MCA', 'BBA', 'MBA', 'B.Sc', 'Any Graduate'].map(course => (
                            <React.Fragment key={course}>
                              <input
                                type="checkbox"
                                className="btn-check"
                                id={`course-${course.replace(/[\s\/.]/g, '-')}`}
                                value={course}
                                checked={formData.eligibleCourses.includes(course)}
                                onChange={handleCourseChange}
                              />
                              <label className="btn btn-outline-primary rounded-pill btn-sm px-3 py-1 fw-medium" htmlFor={`course-${course.replace(/[\s\/.]/g, '-')}`}>{course}</label>
                            </React.Fragment>
                          ))}
                        </div>
                        {errors.eligibleCourses && (
                          <div className="invalid-feedback d-flex" style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                            <i className="bi bi-exclamation-circle me-1"></i> {errors.eligibleCourses}
                          </div>
                        )}
                      </div>

                      <div className="col-12">
                        <label className="form-label-custom">Required Skills <span className="text-danger">*</span></label>
                        <input
                          type="text"
                          className={`form-control-custom w-100 mb-2 ${errors.skills ? 'has-custom-error' : ''}`}
                          placeholder="Type a skill and press Enter..."
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={handleAddSkill}
                        />
                        {errors.skills && (
                          <div className="invalid-feedback d-flex mb-2" style={{ fontSize: '0.85rem', marginTop: '0', paddingLeft: '4px' }}>
                            <i className="bi bi-exclamation-circle me-1"></i> {errors.skills}
                          </div>
                        )}
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                          <span className="text-muted me-1 popular-skills-label">Popular:</span>
                          {['React', 'Node', 'Java', 'Python', 'MongoDB', 'SQL']
                            .filter(skill => !formData.skills.some(s => s.toLowerCase() === skill.toLowerCase()))
                            .map(skill => (
                            <button
                              key={skill}
                              type="button"
                              className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1 popular-skill-btn"
                              onClick={() => addPopularSkill(skill)}
                            >
                              + {skill}
                            </button>
                          ))}
                        </div>
                        <div className="d-flex flex-wrap gap-2 mb-1">
                          {formData.skills.map(skill => (
                            <span key={skill} className="skills-badge">
                              {skill} <i className="bi bi-x-circle-fill cursor-pointer ms-1" onClick={() => removeSkill(skill)}></i>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label-custom">About Internship <span className="text-danger">*</span></label>
                        <textarea
                          name="aboutInternship"
                          className={`form-control-custom w-100 ${touched.aboutInternship ? 'user-touched' : ''} ${errors.aboutInternship === 'Maximum 1000 characters allowed.' ? 'has-custom-error' : ''}`} rows="6"
                          placeholder="Provide a general overview of the internship role and the team..."
                          value={formData.aboutInternship}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          onKeyDown={handleTextareaKeydown}
                          maxLength={1000}
                          required
                        ></textarea>
                        <div className={`invalid-feedback ${errors.aboutInternship ? 'd-flex' : ''}`} style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> {errors.aboutInternship || "Please provide a detailed overview (min 50 characters)."}
                        </div>
                        <div className="text-end text-muted mt-1 char-counter">
                          {formData.aboutInternship.length} / 1000 Characters
                        </div>
                      </div>

                      <div className="col-12">
                        <label className="form-label-custom">Responsibilities <span className="text-danger">*</span></label>
                        <textarea
                          name="responsibilities"
                          className={`form-control-custom w-100 ${touched.responsibilities ? 'user-touched' : ''} ${errors.responsibilities === 'Maximum 1000 characters allowed.' ? 'has-custom-error' : ''}`} rows="6"
                          placeholder="List the day-to-day tasks, expectations, and learning outcomes..."
                          value={formData.responsibilities}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          onKeyDown={handleTextareaKeydown}
                          maxLength={1000}
                          required
                        ></textarea>
                        <div className={`invalid-feedback ${errors.responsibilities ? 'd-flex' : ''}`} style={{ fontSize: '0.85rem', marginTop: '6px', paddingLeft: '4px' }}>
                          <i className="bi bi-exclamation-circle"></i> {errors.responsibilities || "Please list the responsibilities (min 50 characters)."}
                        </div>
                        <div className="text-end text-muted mt-1 char-counter">
                          {formData.responsibilities.length} / 1000 Characters
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Submit Actions */}
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center pt-4 border-top mt-4">
                    <div>
                      {currentStep > 1 && (
                        <button type="button" onClick={() => setCurrentStep(prev => prev - 1)} className="btn btn-light text-secondary fw-semibold border px-4 py-2 shadow-sm rounded-3">
                          <i className="bi bi-arrow-left me-1"></i> Back
                        </button>
                      )}
                    </div>

                    <div className="d-flex gap-3 mt-3 mt-sm-0">
                      {currentStep < 3 ? (
                        <button type="submit" className="btn btn-primary btn-primary-custom px-4 py-2 rounded-3 shadow-sm d-flex align-items-center gap-2 fw-semibold border-0">
                          Next Step <i className="bi bi-arrow-right"></i>
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={handleSaveDraft}
                            className={`btn fw-semibold border px-4 py-2 shadow-sm rounded-3 ${draftSaved ? 'btn-success text-white' : 'btn-light text-secondary'}`}
                          >
                            {draftSaved ? <><i className="bi bi-check-circle me-1"></i> Draft Saved Successfully</> : 'Save as Draft'}
                          </button>
                          <button type="submit" className="btn btn-primary btn-primary-custom px-4 py-2 rounded-3 shadow-sm d-flex align-items-center justify-content-center gap-2 fw-semibold border-0">
                            <i className="bi bi-send"></i> Post Internship
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />

      {/* Success Modal Overlay */}
      {showSuccessModal && (
        <div className="modal-backdrop fade show custom-modal-backdrop"></div>
      )}

      {/* Success Modal */}
      <div className={`modal fade custom-modal ${showSuccessModal ? 'show d-block' : ''}`} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content border-0 shadow-lg modal-content-rounded">
            <div className="modal-body p-5 text-center">
              <div className="mb-4">
                <div className="d-inline-flex align-items-center justify-content-center bg-success bg-opacity-10 rounded-circle success-icon-wrapper">
                  <i className="bi bi-check-lg text-success success-icon"></i>
                </div>
              </div>
              <h3 className="fw-bold text-dark mb-3">Internship Published Successfully</h3>
              <p className="text-muted mb-4">Your internship has been successfully posted and is now visible to candidates.</p>

              <div className="d-flex flex-column gap-3">
                <Link to={`/company/view-internship/${createdInternshipId}`} className="btn btn-primary btn-primary-custom py-3 fw-semibold rounded-3 shadow-sm">
                  View Internship
                </Link>
                <Link to="/company/dashboard" className="btn btn-light text-dark py-3 fw-semibold rounded-3 border">
                  Go to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PostInternship;
