
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import "./globals.css";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitted(true);

    setForm({
      name: "",
      email: "",
      subject: "",
      message: "",
    });
  };

  return (
    <main className="contact-page">

      {/* NAVBAR */}
      <header className="navbar">
        <Link href="/" className="logo">
          VELORA<span>.</span>
        </Link>

        <nav className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop All</Link>
          <Link href="/about">About</Link>
          <Link href="/contact" className="nav-active">
            Contact
          </Link>
        </nav>

        <div className="nav-actions">
          <Link href="/account">Account</Link>
          <Link href="/cart">Bag</Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="contact-hero">
        <div>
          <span className="contact-eyebrow">
            WE ARE HERE FOR YOU
          </span>

          <h1>
            Let's Start
            <br />
            <em>a Conversation.</em>
          </h1>

          <p>
            Questions, feedback or simply want to say hello?
            We'd love to hear from you.
          </p>
        </div>
      </section>

      {/* CONTACT CONTENT */}
      <section className="contact-container">

        {/* CONTACT INFORMATION */}
        <div className="contact-information">
          <span className="contact-eyebrow">
            GET IN TOUCH
          </span>

          <h2>We'd Love to Hear From You.</h2>

          <p>
            Our team is here to help with your shopping experience,
            product enquiries and general questions.
          </p>

          <div className="contact-detail">
            <span>01 / EMAIL</span>
            <h3>Customer Support</h3>
            <p>support@velora.com</p>
          </div>

          <div className="contact-detail">
            <span>02 / PHONE</span>
            <h3>Speak With Us</h3>
            <p>+91 XXXXX XXXXX</p>
          </div>

          <div className="contact-detail">
            <span>03 / BUSINESS HOURS</span>
            <h3>We're Available</h3>
            <p>Monday – Saturday</p>
            <p>10:00 AM – 6:00 PM IST</p>
          </div>

          <div className="contact-note">
            <span>VELORA</span>
            <p>
              Thoughtfully designed menswear.
              Exceptional experiences.
            </p>
          </div>
        </div>

        {/* CONTACT FORM */}
        <div className="contact-form-panel">
          <span className="contact-eyebrow">
            SEND US A MESSAGE
          </span>

          <h2>How Can We Help?</h2>

          {submitted && (
            <div className="contact-success">
              Thank you for contacting VELORA!
              Your demo message has been submitted successfully.
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="contact-form"
          >
            <label>
              Your Name

              <input
                type="text"
                placeholder="Enter your full name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Email Address

              <input
                type="email"
                placeholder="Enter your email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Subject

              <select
                required
                value={form.subject}
                onChange={(e) =>
                  setForm({
                    ...form,
                    subject: e.target.value,
                  })
                }
              >
                <option value="">Select a subject</option>
                <option value="Order Enquiry">
                  Order Enquiry
                </option>
                <option value="Product Information">
                  Product Information
                </option>
                <option value="Returns and Refunds">
                  Returns & Refunds
                </option>
                <option value="General Feedback">
                  General Feedback
                </option>
                <option value="Other">
                  Other
                </option>
              </select>
            </label>

            <label>
              Your Message

              <textarea
                rows={5}
                placeholder="Write your message here..."
                required
                value={form.message}
                onChange={(e) =>
                  setForm({
                    ...form,
                    message: e.target.value,
                  })
                }
              />
            </label>

            <button
              type="submit"
              className="contact-button"
            >
              SEND MESSAGE →
            </button>
          </form>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="contact-bottom">
        <span className="contact-eyebrow">
          THE VELORA EXPERIENCE
        </span>

        <h2>Style Begins With a Conversation.</h2>

        <Link href="/shop" className="contact-button">
          EXPLORE OUR COLLECTION →
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-main">

          <div className="footer-brand">
            <Link href="/" className="logo">
              VELORA<span>.</span>
            </Link>

            <p>
              Timeless essentials. Modern identity.
            </p>
          </div>

          <div className="footer-column">
            <h3>EXPLORE</h3>

            <Link href="/shop">Shop All</Link>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
          </div>

          <div className="footer-column">
            <h3>ACCOUNT</h3>

            <Link href="/account">My Account</Link>
            <Link href="/cart">Shopping Bag</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © 2026 VELORA. Developed under SK Solution.
          </p>
        </div>

      </footer>

    </main>
  );
}
