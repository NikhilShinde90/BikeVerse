import { useState } from "react";
import { toast } from "react-toastify";
import {
  FiMapPin,
  FiPhoneCall,
  FiMail,
  FiClock,
  FiSend,
  FiMessageSquare,
  FiHelpCircle,
  FiChevronDown,
  FiChevronUp,
  FiGlobe,
  FiShield,
  FiCheckCircle,
} from "react-icons/fi";
import "../styles/Contact.css";

const FAQS = [
  {
    question: "How do I schedule a test ride for a bike?",
    answer:
      "Select 'Test Ride Booking' in the contact form or visit any official AutoVerse dealership. Bring a valid motorcycle driving license for verification.",
  },
  {
    question: "What payment gateways are supported during checkout?",
    answer:
      "AutoVerse supports Cashfree Payments, Credit/Debit cards, UPI (GPay, PhonePe, Paytm), NetBanking, and authorized dealer financing options.",
  },
  {
    question: "How is home delivery handled after booking?",
    answer:
      "Once payment verification and RTO registration paperwork complete, your bike is dispatched via enclosed vehicle transport straight to your doorstep.",
  },
  {
    question: "How do I register as an authorized BikeVerse Dealer?",
    answer:
      "Submit an inquiry with the subject 'Dealership Application'. Our expansion team will review your location and contact you within 48 hours.",
  },
];

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    queryType: "General Inquiry",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.subject.trim() ||
      !form.message.trim()
    ) {
      toast.warning("Please complete all required form fields");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      toast.success(
        "Thank you! Your message has been received. Our team will contact you shortly 🚀"
      );

      setForm({
        name: "",
        email: "",
        phone: "",
        queryType: "General Inquiry",
        subject: "",
        message: "",
      });
    }, 800);
  };

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="contact-page-wrapper">
      {/* HERO BANNER */}
      <section className="contact-hero">
        <div className="contact-hero-overlay"></div>
        <div className="contact-hero-content">
          <span className="contact-badge">
            <FiMessageSquare /> AutoVerse Support Hub
          </span>
          <h1>Get in Touch With Our Moto Experts</h1>
          <p>
            Have questions about bike specifications, financing, test rides, or order status? We are here to assist you 24/7.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT SECTION */}
      <main className="contact-main-container">
        <div className="contact-grid">
          {/* LEFT: INFO CARDS */}
          <div className="contact-info-column">
            <div className="info-header">
              <h2>Contact Information</h2>
              <p>Reach out through any of our official support channels.</p>
            </div>

            <div className="info-card-list">
              <a
                href="https://maps.google.com/?q=Pune,Maharashtra"
                target="_blank"
                rel="noreferrer"
                className="contact-card-item"
              >
                <div className="card-icon-box">
                  <FiMapPin />
                </div>
                <div>
                  <h4>Headquarters & Showroom</h4>
                  <p>AutoVerse Hub, SB Road, Pune, Maharashtra 411016</p>
                </div>
              </a>

              <a href="tel:+919022963698" className="contact-card-item">
                <div className="card-icon-box">
                  <FiPhoneCall />
                </div>
                <div>
                  <h4>Phone & WhatsApp</h4>
                  <p>+91 9022963698 (Customer Care)</p>
                </div>
              </a>

              <a href="mailto:support@autoverse.com" className="contact-card-item">
                <div className="card-icon-box">
                  <FiMail />
                </div>
                <div>
                  <h4>Email Support</h4>
                  <p>support@autoverse.com</p>
                </div>
              </a>

              <div className="contact-card-item">
                <div className="card-icon-box">
                  <FiClock />
                </div>
                <div>
                  <h4>Support Hours</h4>
                  <p>Monday - Saturday: 9:00 AM - 7:00 PM IST</p>
                  <span className="availability-tag">
                    <FiCheckCircle /> 24/7 Online Order Assistance
                  </span>
                </div>
              </div>
            </div>

            {/* TRUST BADGE BOX */}
            <div className="trust-card">
              <FiShield className="trust-icon" />
              <div>
                <h5>Verified Dealership Network</h5>
                <p>All inquiries are handled directly by certified AutoVerse brand representatives.</p>
              </div>
            </div>
          </div>

          {/* RIGHT: CONTACT FORM */}
          <div className="contact-form-column">
            <div className="form-card">
              <h3>Send Us a Message</h3>
              <p className="form-subtitle">
                Fill in the details below and an expert will respond within 2 hours.
              </p>

              <form onSubmit={handleSubmit} className="actual-contact-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="e.g. Rahul Sharma"
                      value={form.name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="name@example.com"
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="text"
                      name="phone"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label>Inquiry Type</label>
                    <select
                      name="queryType"
                      value={form.queryType}
                      onChange={handleChange}
                      className="form-select"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Test Ride Booking">Test Ride Booking</option>
                      <option value="Dealership Application">Dealership Application</option>
                      <option value="Payment / Order Support">Payment / Order Support</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Subject *</label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="e.g. Booking test ride for Meteor 350"
                    value={form.subject}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label>Your Message *</label>
                  <textarea
                    rows="5"
                    name="message"
                    placeholder="Write details about your question, requested test ride date, or bike preference..."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className="submit-contact-btn"
                  disabled={loading}
                >
                  {loading ? (
                    "Sending Message..."
                  ) : (
                    <>
                      Send Message <FiSend />
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* FAQ ACCORDION SECTION */}
        <section className="faq-section">
          <div className="faq-header">
            <FiHelpCircle className="faq-icon" />
            <h2>Frequently Asked Questions</h2>
            <p>Quick answers to common questions about buying bikes on AutoVerse.</p>
          </div>

          <div className="faq-accordion-list">
            {FAQS.map((faq, index) => (
              <div
                key={index}
                className={`faq-item ${openFaq === index ? "open" : ""}`}
                onClick={() => toggleFaq(index)}
              >
                <div className="faq-question-bar">
                  <h4>{faq.question}</h4>
                  <button className="faq-toggle-icon">
                    {openFaq === index ? <FiChevronUp /> : <FiChevronDown />}
                  </button>
                </div>

                {openFaq === index && (
                  <div className="faq-answer-body">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* EMBEDDED MAP SECTION */}
        <section className="map-section">
          <div className="map-header">
            <h2>Visit Our Flagship Showroom</h2>
            <p>Experience motorcycles in person at our Pune experience center.</p>
          </div>

          <div className="map-frame-box">
            <iframe
              title="Google Map Location"
              src="https://www.google.com/maps?q=Pune%2C%20Maharashtra&output=embed"
              loading="lazy"
              allowFullScreen
            ></iframe>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Contact;