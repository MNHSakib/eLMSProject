import React from 'react';

const Footer = () => {
  return (
    <footer className="glass py-6 text-center border-t border-white/5 mt-auto">
      <p className="text-sm text-surface-200/50">
        © {new Date().getFullYear()} Antigravity LMS. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
