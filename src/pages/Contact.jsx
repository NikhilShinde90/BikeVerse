import { useState } from "react";
import "../styles/Contact.css";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.message) {
      alert("Please fill all fields");
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="contact-container">

      {/* LEFT */}
      <div className="contact-left">
        <h1>Let's Talk 🚀</h1>
        <p>We help you find your perfect bike.</p>

        <div className="contact-info">
          <p>📞 +91 9022963698</p>
          <p>📧 support@bikeverse.com</p>
          <p>📍 Pune, India</p>
        </div>
      </div> {/*  closed LEFT */}

      {/* RIGHT */}
      <div className="contact-right">
        <div className="contact-card">

          <h2>Contact Us</h2>

          {submitted ? (
            <p className="success-msg">
              ✅ Message sent! We'll get back to you soon.
            </p>
          ) : (
            <>
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={form.name}
                onChange={handleChange}
              />

              <input
                type="email"
                name="email"
                placeholder="Your Email"
                value={form.email}
                onChange={handleChange}
              />

              <textarea
                name="message"
                placeholder="Your Message"
                value={form.message}
                onChange={handleChange}
              />

              <button onClick={handleSubmit}>
                Send Message
              </button>
            </>
          )}

        </div>
      </div>

    </div>
  );
}

export default Contact;