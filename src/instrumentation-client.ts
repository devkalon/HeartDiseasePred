// Next.js runs this entry before hydration. Leave production DOM untouched.
import { clearExtensionMarkers } from './lib/extension-markers';

if (process.env.NODE_ENV === 'development') {
  clearExtensionMarkers(document);
}
