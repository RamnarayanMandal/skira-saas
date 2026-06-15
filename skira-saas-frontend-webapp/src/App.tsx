/**
 * Main Application Component
 * Uses React Router for navigation and routing with SEO support
 */

import { RouterProvider } from 'react-router-dom';
import { SEOProvider } from '@/components/seo/SEO';
import { router } from './router';

function App() {
  return (
    <SEOProvider>
      <RouterProvider router={router} />
    </SEOProvider>
  );
}

export default App;
