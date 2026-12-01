import { createRoot, hydrateRoot } from 'react-dom/client';

const root = document.getElementById('app')!;
const app = <h1>Jatin</h1>;

if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
