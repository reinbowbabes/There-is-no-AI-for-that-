import {AnchorHTMLAttributes, MouseEvent, createContext, useContext} from 'react';

type NavigateFn = (href: string) => void;

const NavigationContext = createContext<NavigateFn>(() => {});

export const NavigationProvider = NavigationContext.Provider;

export function useNavigate(): NavigateFn {
  return useContext(NavigationContext);
}

interface AppLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
}

export function AppLink({href, onClick, children, ...rest}: AppLinkProps) {
  const navigate = useNavigate();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(event);
    }

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }

    if (href.startsWith('/')) {
      event.preventDefault();
      navigate(href);
    }
  };

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
