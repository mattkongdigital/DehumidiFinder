// The model's photo, from the first shop listing that has one, or the
// dehumidifier icon as a placeholder. Plain <img>: a static export has no
// image optimiser.
export function ProductImage({ model, eager = false }) {
  if (!model.image) {
    return <img className="placeholder" src="/brand/dehumidifinder-app-icon.svg" alt="" width="40" height="40" />;
  }
  return (
    <img
      src={model.image}
      alt={model.display}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}
