function AuthLayout({
  children,
  image,
  imageText,
}) {
  return (
    <main className="auth-layout">
      <section
        className="auth-image-section"
        style={{
          backgroundImage: `url(${image})`,
        }}
      >
        <div className="auth-image-overlay"></div>

        <h2 className="auth-image-text">
          {imageText}
        </h2>
      </section>

      <section className="auth-form-section">
        {children}
      </section>
    </main>
  );
}

export default AuthLayout;