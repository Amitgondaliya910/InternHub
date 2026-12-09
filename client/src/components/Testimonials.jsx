import React from 'react';

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: "Priya Desai",
      role: "Software Engineering Intern at TechNova",
      content: "InternHub made finding my first tech internship incredibly easy. The platform is intuitive, and I landed a role within two weeks of creating my profile!",
      rating: 5,
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    },
    {
      id: 2,
      name: "Rahul Singh",
      role: "HR Manager at GrowthLabs",
      content: "The platform's skill-based matching algorithm saved us countless hours of filtering through irrelevant resumes. We found our ideal intern effortlessly.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    },
    {
      id: 3,
      name: "Ram Sharma",
      role: "Data Science Intern at CodeCraft",
      content: "I was struggling to find entry-level data roles until I found InternHub. The direct application process and clean interface saved me so much time and stress.",
      rating: 5,
      image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
    }
  ];

  return (
    <section className="py-5" style={{ background: '#f8fafc' }}>
      <div className="container py-4">
        
        <div className="text-center mb-5">
          <h2 className="fw-bolder mb-3" style={{ color: '#0f172a', letterSpacing: '-0.5px' }}>
            What Our Users Say
          </h2>
          <p className="text-muted mx-auto" style={{ maxWidth: '600px', fontSize: '1.1rem' }}>
            Hear from the students and companies who have successfully used InternHub to achieve their goals.
          </p>
        </div>

        <div className="row g-4">
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="col-lg-4 col-md-6">
              <div 
                className="card h-100 border-0 p-4" 
                style={{ 
                  borderRadius: '20px', 
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'default'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 15px 35px rgba(37, 99, 235, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.04)';
                }}
              >
                <div className="mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <i key={i} className="bi bi-star-fill text-warning me-1" style={{ fontSize: '1.1rem' }}></i>
                  ))}
                </div>
                
                <p className="card-text mb-4" style={{ color: '#475569', fontSize: '0.95rem', lineHeight: '1.6', flexGrow: 1 }}>
                  "{testimonial.content}"
                </p>
                
                <div className="d-flex align-items-center mt-auto">
                  <img 
                    src={testimonial.image} 
                    alt={testimonial.name} 
                    className="rounded-circle me-3" 
                    style={{ width: '56px', height: '56px', objectFit: 'cover' }}
                  />
                  <div>
                    <h5 className="mb-1 fw-bold" style={{ color: '#0f172a', fontSize: '1.05rem' }}>{testimonial.name}</h5>
                    <p className="mb-0 text-muted" style={{ fontSize: '0.85rem' }}>{testimonial.role}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
