import React from 'react';
import ReactDOM from 'react-dom';

type Props = {
  children: React.ReactNode;
};

const Portal: React.FC<Props> = ({ children }) => {
  if (typeof document === 'undefined') return <>{children}</>;

  return ReactDOM.createPortal(
    children,
    document.querySelector(".beyonders-sheet") ?? document.body
  );
};

export default Portal;
