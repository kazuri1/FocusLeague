import { LogIn, LogOut } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useClickOutside } from '@/hooks/useClickOutside';

export function AccountMenu() {
  const { user, signInWithGoogle, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setIsOpen(false), []);
  useClickOutside(ref, isOpen, close);

  const avatar = user?.user_metadata.avatar_url;
  const name = user?.user_metadata.full_name || user?.email;

  return (
    <div ref={ref} className="header-menu header-menu-account">
      <button
        type="button"
        className="header-button"
        aria-label="Account"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        {avatar ? (
          <img src={avatar} alt="" className="avatar" />
        ) : (
          (name?.[0]?.toUpperCase() ?? <LogIn size={20} />)
        )}
      </button>

      {isOpen && (
        <div className="header-dropdown">
          {user ? (
            <>
              <div className="account-details">
                {avatar && <img src={avatar} alt="" className="avatar account-avatar" />}
                <div>
                  <div className="account-name">{name}</div>
                  <div className="account-email">{user.email}</div>
                </div>
              </div>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  signOut();
                  close();
                }}
              >
                <LogOut size={18} /> Sign out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="dropdown-item"
                onClick={() => {
                  signInWithGoogle();
                  close();
                }}
              >
                <GoogleIcon />
                Sign in with Google
              </button>
              <p className="account-hint">
                Without an account, your projects and tasks are saved in this browser only.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const GoogleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
    />
    <path
      fill="#4285F4"
      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
    />
    <path
      fill="#FBBC05"
      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
    />
    <path
      fill="#34A853"
      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
    />
  </svg>
);
