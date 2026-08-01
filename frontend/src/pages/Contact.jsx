import { useState } from 'react';

import {
  FaClock,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhone,
} from 'react-icons/fa';

import {
  sendContactMessage,
} from '../services/contactService';

function Contact() {
  const [formData, setFormData] =
    useState({
      name: '',
      email: '',
      subject: '',
      message: '',
    });

  const [errors, setErrors] =
    useState({});

  const [
    isSubmitted,
    setIsSubmitted,
  ] = useState(false);

  const [
    isSending,
    setIsSending,
  ] = useState(false);

  const [
    serverError,
    setServerError,
  ] = useState('');

  function handleChange(event) {
    const { name, value } =
      event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [name]: '',
    }));

    setIsSubmitted(false);
    setServerError('');
  }

  function validateForm() {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name =
        'Your name is required.';
    }

    if (!formData.email.trim()) {
      newErrors.email =
        'Your email is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
      )
    ) {
      newErrors.email =
        'Enter a valid email address.';
    }

    if (!formData.subject.trim()) {
      newErrors.subject =
        'Please enter a subject.';
    }

    if (!formData.message.trim()) {
      newErrors.message =
        'Please enter your message.';
    } else if (
      formData.message.trim().length < 10
    ) {
      newErrors.message =
        'Your message must contain at least 10 characters.';
    }

    return newErrors;
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors =
      validateForm();

    if (
      Object.keys(newErrors).length > 0
    ) {
      setErrors(newErrors);
      setIsSubmitted(false);
      setServerError('');

      return;
    }

    try {
      setIsSending(true);
      setIsSubmitted(false);
      setServerError('');
      setErrors({});

      await sendContactMessage({
        name: formData.name.trim(),
        email: formData.email
          .trim()
          .toLowerCase(),
        phone: '',
        subject:
          formData.subject.trim(),
        message:
          formData.message.trim(),
      });

      setIsSubmitted(true);

      setFormData({
        name: '',
        email: '',
        subject: '',
        message: '',
      });
    } catch (error) {
      console.error(error);

      setServerError(
        error.message ||
          'Unable to send your message. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <main className="contact-page">
      <section className="contact-hero">
        <div className="container">
          <span className="eyebrow">
            Get in touch
          </span>

          <h1>
            We would love to hear from
            you.
          </h1>

          <p>
            Have a question, suggestion,
            or problem with your order?
            Send us a message and our
            team will help you.
          </p>
        </div>
      </section>

      <section className="contact-content-section">
        <div className="container contact-layout">
          <div className="contact-details">
            <span className="eyebrow">
              Contact information
            </span>

            <h2>
              Let’s start a conversation.
            </h2>

            <p className="contact-intro">
              Reach out using the form or
              contact us directly using
              the details below.
            </p>

            <div className="contact-info-list">
              <article className="contact-info-card">
                <div className="contact-info-icon">
                  <FaPhone />
                </div>

                <div>
                  <span>Call us</span>

                  <strong>
                    +94 77 123 4567
                  </strong>
                </div>
              </article>

              <article className="contact-info-card">
                <div className="contact-info-icon">
                  <FaEnvelope />
                </div>

                <div>
                  <span>Email us</span>

                  <strong>
                    hello@foodiehub.lk
                  </strong>
                </div>
              </article>

              <article className="contact-info-card">
                <div className="contact-info-icon">
                  <FaMapMarkerAlt />
                </div>

                <div>
                  <span>Visit us</span>

                  <strong>
                    Colombo, Sri Lanka
                  </strong>
                </div>
              </article>

              <article className="contact-info-card">
                <div className="contact-info-icon">
                  <FaClock />
                </div>

                <div>
                  <span>
                    Working hours
                  </span>

                  <strong>
                    Monday - Sunday,
                    8 AM - 10 PM
                  </strong>
                </div>
              </article>
            </div>
          </div>

          <div className="contact-form-card">
            <h2>Send us a message</h2>

            <p>
              Complete the form below and
              we will get back to you.
            </p>

            {isSubmitted && (
              <div className="contact-success-message">
                Your message has been sent
                successfully.
              </div>
            )}

            {serverError && (
              <div className="contact-server-error">
                {serverError}
              </div>
            )}

            <form
              className="contact-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="contact-form-row">
                <div className="contact-form-group">
                  <label htmlFor="contact-name">
                    Full Name
                  </label>

                  <input
                    type="text"
                    id="contact-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    disabled={isSending}
                    className={
                      errors.name
                        ? 'contact-input-error'
                        : ''
                    }
                  />

                  {errors.name && (
                    <span className="contact-error-message">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="contact-form-group">
                  <label htmlFor="contact-email">
                    Email Address
                  </label>

                  <input
                    type="email"
                    id="contact-email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    disabled={isSending}
                    className={
                      errors.email
                        ? 'contact-input-error'
                        : ''
                    }
                  />

                  {errors.email && (
                    <span className="contact-error-message">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-subject">
                  Subject
                </label>

                <input
                  type="text"
                  id="contact-subject"
                  name="subject"
                  value={
                    formData.subject
                  }
                  onChange={handleChange}
                  placeholder="How can we help?"
                  disabled={isSending}
                  className={
                    errors.subject
                      ? 'contact-input-error'
                      : ''
                  }
                />

                {errors.subject && (
                  <span className="contact-error-message">
                    {errors.subject}
                  </span>
                )}
              </div>

              <div className="contact-form-group">
                <label htmlFor="contact-message">
                  Message
                </label>

                <textarea
                  id="contact-message"
                  name="message"
                  value={
                    formData.message
                  }
                  onChange={handleChange}
                  placeholder="Write your message here..."
                  rows="6"
                  disabled={isSending}
                  className={
                    errors.message
                      ? 'contact-input-error'
                      : ''
                  }
                />

                {errors.message && (
                  <span className="contact-error-message">
                    {errors.message}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="contact-submit-button"
                disabled={isSending}
              >
                <FaPaperPlane />

                {isSending
                  ? 'Sending...'
                  : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Contact;