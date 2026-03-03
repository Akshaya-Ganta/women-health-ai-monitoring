const navItems = ['Dashboard', 'Education (NGO)', 'Patch Distribution', 'Virtual Doctor'];

export default function Sidebar() {
  return (
    <aside className="w-full border-b border-slate-200 bg-white md:w-64 md:border-b-0 md:border-r">
      <nav className="px-3 py-4 md:px-4 md:py-6">
        <ul className="grid grid-cols-2 gap-2 md:grid-cols-1">
          {navItems.map((item, index) => (
            <li key={item}>
              <button
                type="button"
                className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  index === 0
                    ? 'bg-medicalLightBlue text-medicalBlue'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-medicalBlue'
                }`}
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
