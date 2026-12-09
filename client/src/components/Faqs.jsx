import React from "react";

const FAQS = [
  {
    question: "Is InternHub free for students?",
    answer:
      "Yes. Students can create an account, browse internships, and apply for opportunities completely free of charge.",
  },
  {
    question: "How do I apply for an internship?",
    answer:
      "Create your account, complete your profile, upload your resume, and click the Apply button on any internship listing.",
  },
  {
    question: "Can companies post internships?",
    answer:
      "Yes. Registered companies can post internship opportunities, manage applications, and connect with talented students.",
  },
  {
    question: "Can I apply for multiple internships?",
    answer:
      "Yes. You can apply for multiple internships that match your skills and career interests.",
  },
  {
    question: "Is my personal information secure?",
    answer:
      "Absolutely. Your personal information is securely stored and protected according to our privacy policy.",
  },
  {
    question: "Can I edit my profile after registration?",
    answer:
      "Yes. You can update your profile, resume, education, and skills anytime from your dashboard.",
  },
  {
    question: "How will I know if a company responds?",
    answer:
      "You will receive notifications on your dashboard whenever your application status changes.",
  },
  {
    question: "Who can use InternHub?",
    answer:
      "InternHub is designed for students, companies, and administrators.",
  },
];

const FAQ = () => {
  return (
    <section className="py-5 bg-light">
      <div className="container">

        {/* Heading */}
        {/* Heading */}
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>
            Frequently Asked Questions
          </h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            Find answers to the most common questions about InternHub,
            internship applications, companies and account management.
          </p>
        </div>

        {/* Accordion */}
        <div className="row justify-content-center">
          <div className="col-lg-9">

            <div className="accordion" id="faqAccordion">

              {FAQS.map((faq, index) => (

                <div
                  className="accordion-item shadow-sm mb-3"
                  key={index}
                >

                  <h2 className="accordion-header">

                    <button
                      className="accordion-button collapsed"
                      type="button"
                      data-bs-toggle="collapse"
                      data-bs-target={`#faq${index}`}
                      aria-expanded="false"
                    >
                      {faq.question}
                    </button>

                  </h2>

                  <div
                    id={`faq${index}`}
                    className="accordion-collapse collapse"
                    data-bs-parent="#faqAccordion"
                  >

                    <div className="accordion-body">
                      {faq.answer}
                    </div>

                  </div>

                </div>

              ))}

            </div>

          </div>
        </div>

      </div>
    </section>
  );
};

export default FAQ;