import React from 'react';
import { createRootRoute, Link, Outlet } from '@tanstack/react-router';

export const Route = createRootRoute({
  component: RootLayout,
});

function RootLayout() {
  return React.createElement(
    'div',
    { className: 'min-h-screen bg-gray-50' },
    React.createElement(
      'header',
      { className: 'border-b bg-white px-6 py-3' },
      React.createElement(
        'nav',
        { className: 'flex items-center gap-4' },
        React.createElement(
          Link,
          { to: '/cars', className: 'text-sm font-medium hover:underline' },
          'Авто'
        ),
        React.createElement(
          Link,
          { to: '/login', className: 'text-sm font-medium hover:underline' },
          'Вхід'
        )
      )
    ),
    React.createElement('main', { className: 'p-6' }, React.createElement(Outlet))
  );
}