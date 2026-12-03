// Makes the pre-rendered contact form interactive (loaded by main.js when the section comes near)
import { hydrateRoot } from 'react-dom/client';
import { ContactForm } from '../app/ContactForm.jsx';

const el = document.querySelector('[data-ile="contact"]');
if (el) hydrateRoot(el, <ContactForm action={el.dataset.action} />);
