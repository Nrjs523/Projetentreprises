function FormField({ label, id, hint, ...inputProps }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}
        {inputProps.required && (
          <span className="required-mark"> *</span>
        )}
      </label>

      <input
        id={id}
        className="form-field-input"
        {...inputProps}
      />

      {hint && <small className="field-hint">{hint}</small>}
    </div>
  );
}

export default FormField;