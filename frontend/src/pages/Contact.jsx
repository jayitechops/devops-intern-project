import { useState } from 'react'
import { appAPI } from '../services/apiService'
import '../styles/Contact.css'

function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submission, setSubmission] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    setIsSubmitting(true)
    setSubmission(null)

    try {
      await appAPI.submitMessage({
        name: formData.get('name'),
        email: formData.get('email'),
        message: formData.get('message')
      })
      form.reset()
      setSubmission({ type: 'success', message: 'Thanks for reaching out. Your message has been received.' })
    } catch (error) {
      setSubmission({ type: 'error', message: error.message })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="app-container contact-page">
      <header className="contact-header">
        <a className="contact-brand" href="/" aria-label="DevOps home">
          <span className="logo-icon">⚛️</span>
          <span>DevOps</span>
        </a>
        <a className="contact-home-link" href="/">Back to home <span aria-hidden="true">↗</span></a>
      </header>

      <main className="contact-main">
        <section className="contact-intro" aria-labelledby="contact-title">
          <p className="contact-eyebrow">LET&apos;S TALK</p>
          <h1 id="contact-title">Have a question? <span>We&apos;re here to help.</span></h1>
          <p className="contact-description">
            Tell us what you&apos;re working on or how we can help. Send us a message and we&apos;ll get back to you.
          </p>
          <div className="contact-note">
            <span className="contact-note-icon" aria-hidden="true">✦</span>
            <div>
              <strong>We value your message</strong>
              <p>Your details are saved securely so we can respond to your enquiry.</p>
            </div>
          </div>
        </section>

        <section className="contact-form-card" aria-label="Send us a message">
          <div className="contact-form-heading">
            <span className="contact-form-icon" aria-hidden="true">✉</span>
            <div>
              <h2>Send us a message</h2>
              <p>Fill out the form and we&apos;ll be in touch.</p>
            </div>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <label htmlFor="contact-name">Your name</label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Smith"
              maxLength={100}
              required
            />

            <label htmlFor="contact-email">Email address</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="jane@example.com"
              maxLength={254}
              required
            />

            <label htmlFor="contact-message">How can we help?</label>
            <textarea
              id="contact-message"
              name="message"
              placeholder="Write your message here..."
              maxLength={500}
              rows={5}
              required
            />
            <p className="contact-form-hint">Up to 500 characters.</p>

            {submission && (
              <p className={`contact-feedback ${submission.type}`} role={submission.type === 'error' ? 'alert' : 'status'}>
                {submission.message}
              </p>
            )}

            <button className="contact-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Send message'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>
        </section>
      </main>

      <footer className="contact-footer">
        <span>© 2024 DevOps Intern Project</span>
        <a href="/">Return to the homepage</a>
      </footer>
    </div>
  )
}

export default Contact
