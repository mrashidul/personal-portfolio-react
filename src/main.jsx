import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import parse, { domToReact } from 'html-react-parser';
import pages from './pages.json';
import projects from './projects.json';

const page = location.pathname.split('/').pop()?.replace(/\.html$/, '') || 'index';
const currentPage = pages[page] ? page : '404';
const caseStudy = projects.find(project => project.id === new URLSearchParams(location.search).get('id'));

function App() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [filter, setFilter] = useState('All Projects');
  const [formState, setFormState] = useState({ message: '', sending: false });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* storage disabled */ }
  }, [theme]);
  useEffect(() => {
    const close = event => { if (event.key === 'Escape') setMenuOpen(false); };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, []);
  useEffect(() => {
    if (currentPage !== 'index' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) setActiveSection(entry.target.id);
    }), { rootMargin: '-25% 0px -65% 0px' });
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (currentPage === 'project-details' && caseStudy) document.title = `${caseStudy.name} | Md. Rashidul Islam`;
  }, []);

  const nav = [
    ['Home', 'index.html#home', 'home'], ['About', 'index.html#about', 'about'],
    ['Experience', 'index.html#experience', 'experience'], ['Skills', 'index.html#skills', 'skills'],
    ['Projects', 'projects.html', 'projects'], ['Research', 'research.html', 'research'],
    ['Education', 'index.html#education', 'education'], ['Contact', 'index.html#contact', 'contact']
  ];

  async function submitContact(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.reportValidity()) { setFormState({ message: 'Please complete every field with a valid email address.', sending: false }); return; }
    const data = new FormData(form);
    const endpoint = window.PORTFOLIO_FORM_ENDPOINT;
    if (endpoint) {
      setFormState({ message: 'Sending your message…', sending: true });
      try {
        const response = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error('Delivery failed');
        form.reset(); setFormState({ message: 'Your message was sent successfully.', sending: false });
      } catch { setFormState({ message: 'The message could not be sent. Please email rashidul.guru@gmail.com directly.', sending: false }); }
      return;
    }
    const subject = `${data.get('purpose')}: ${data.get('subject')}`;
    const body = `From: ${data.get('name')} <${data.get('email')}>\nPurpose: ${data.get('purpose')}\n\n${data.get('message')}`;
    setFormState({ message: 'Your email app is opening. Please send the prepared message there.', sending: false });
    location.href = `mailto:rashidul.guru@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  const replacements = {
    'case-title': caseStudy?.name || 'Project not found',
    'case-summary': caseStudy?.description, 'case-status': caseStudy?.status,
    'case-status-side': caseStudy?.status,
    'case-category': caseStudy ? `${caseStudy.category.toUpperCase()} / CASE STUDY` : undefined,
    'case-type': caseStudy?.kind, 'case-tech': caseStudy?.tech,
    'case-overview': caseStudy?.description
  };
  const parseOptions = { replace(node) {
    if (node.type !== 'tag') return;
    const { id, class: className, 'data-filter': category, 'data-category': cardCategory } = node.attribs || {};
    if (id === 'contact-form') return <form id="contact-form" noValidate onSubmit={submitContact}>{domToReact(node.children, parseOptions)}</form>;
    if (className?.includes('form-status')) return <p className="form-status" role="status" aria-live="polite">{formState.message}</p>;
    if (category) return <button type="button" className={className + (filter === category ? ' active' : '')} aria-pressed={filter === category} onClick={() => setFilter(category)}>{domToReact(node.children, parseOptions)}</button>;
    if (className?.includes('project-card') && cardCategory) return <article className={className} data-category={cardCategory} hidden={filter !== 'All Projects' && cardCategory !== filter}>{domToReact(node.children, parseOptions)}</article>;
    if (id === 'case-art' && caseStudy) return <div id="case-art" className={`${className || ''} art-${caseStudy.id}`}>{domToReact(node.children, parseOptions)}</div>;
    if (id && Object.hasOwn(replacements, id) && replacements[id] != null) return React.createElement(node.name, { id, className }, replacements[id]);
  }};
  const content = parse(pages[currentPage].main, parseOptions);

  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header"><div className="wrap header-inner">
      <a className="brand" href="index.html" aria-label="Md. Rashidul Islam, home"><span className="brand-mark">RI<span>.</span></span><span className="brand-name">RASHIDUL ISLAM<small>ENGINEER / RESEARCHER</small></span></a>
      <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="site-nav" onClick={() => setMenuOpen(!menuOpen)}><span></span><span></span><span></span></button>
      <nav id="site-nav" className={`site-nav${menuOpen ? ' open' : ''}`} aria-label="Primary navigation">{nav.map(([label, href, key]) => <a key={label} href={href} className={(currentPage === 'index' && activeSection === key) || (currentPage === key) ? 'current' : undefined} aria-current={(currentPage === 'index' && activeSection === key) || currentPage === key ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}<a className="nav-cv" href="assets/documents/resume.pdf" download>Download CV ↗</a></nav>
      <button className="theme-toggle" type="button" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title="Toggle colour theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span></button>
    </div></header>
    {content}
    <footer className="site-footer"><div className="wrap footer-grid"><div><a className="footer-brand" href="index.html">Md. Rashidul Islam<span>.</span></a><p>Senior Full-Stack Developer · Chief Technology Officer · AI/ML Researcher</p></div><div><span className="eyebrow">EXPLORE</span><a href="projects.html">Selected work</a><a href="research.html">Research</a><a href="resume.html">Résumé</a><a href="privacy.html">Privacy</a></div><div><span className="eyebrow">CONNECT</span><a href="mailto:rashidul.guru@gmail.com">Email</a><a href="https://www.linkedin.com/in/engmdrashidulislam/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="index.html#contact">Start a conversation</a></div></div><div className="wrap footer-bottom"><span>© 2026 Md. Rashidul Islam. All rights reserved.</span><a href="#main">Back to top ↑</a></div></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
