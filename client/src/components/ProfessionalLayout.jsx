import PropTypes from "prop-types";

export default function ProfessionalLayout({ children }) {
  return (
    <div className="min-h-screen text-slate-900">
      <div className="relative mx-auto max-w-7xl px-4 py-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-80">
          <div className="h-full w-full bg-[radial-gradient(closest-side,rgba(30,64,175,0.16),transparent)]" />
        </div>

        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

ProfessionalLayout.propTypes = {
  children: PropTypes.node.isRequired,
};
