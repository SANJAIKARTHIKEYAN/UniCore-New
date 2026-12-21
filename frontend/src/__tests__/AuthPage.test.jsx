import React from 'react';
import { beforeEach, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import AuthPage from '../pages/AuthPage';
import { api } from '../services/api';

vi.mock('../services/api', () => ({ api: { login: vi.fn() } }));

beforeEach(() => {
  localStorage.clear();
  api.login.mockReset();
});

it('starts blank and clears credentials and visibility on role changes', () => {
  render(<AuthPage onAuthSuccess={vi.fn()} />);
  const email = screen.getByLabelText('Institutional email');
  const password = screen.getByLabelText('Password');
  expect(email).toHaveValue('');
  expect(password).toHaveValue('');
  fireEvent.change(email, { target: { value: 'test@example.org' } });
  fireEvent.change(password, { target: { value: 'example' } });
  fireEvent.click(screen.getByTitle('Show password'));
  expect(password).toHaveAttribute('type', 'text');
  fireEvent.click(screen.getByRole('button', { name: 'Faculty' }));
  expect(password).toHaveAttribute('type', 'password');
  expect(password).toHaveValue('');
  expect(email).toHaveValue('');
});

it('does not retain a token when the selected role differs from the server response', async () => {
  const onSuccess = vi.fn();
  api.login.mockResolvedValue({ token: 'sample', user: { role: 'ADMIN' } });
  render(<AuthPage onAuthSuccess={onSuccess} />);
  fireEvent.submit(screen.getByLabelText('Password').form);
  expect(await screen.findByRole('alert')).toHaveTextContent('Choose the role');
  expect(localStorage.getItem('unicore_token')).toBeNull();
  expect(onSuccess).not.toHaveBeenCalled();
});
