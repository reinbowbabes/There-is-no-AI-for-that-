import {renderToString} from 'react-dom/server';
import App from './App.tsx';

export function renderRoute(urlPath: string): string {
  return renderToString(<App initialPath={urlPath} />);
}
