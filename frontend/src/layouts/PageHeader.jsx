import "./PageHeader.css";

function PageHeader({ title, description, eyebrow, actions }) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="page-header__eyebrow">{eyebrow}</p>}
        <h1 className="page-header__title">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
      </div>
      {actions && <div>{actions}</div>}
    </header>
  );
}
export default PageHeader;
