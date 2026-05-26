import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AddPatient from './AddPatient';

vi.mock('../utils/api', () => ({
  api: {
    createPatient: vi.fn().mockResolvedValue({ success: true, patient: { id: 1 } }),
  },
}));

import { api } from '../utils/api';

describe('AddPatient form validation', () => {
  it('shows validation errors when required fields are missing', async () => {
    render(
      <MemoryRouter>
        <AddPatient />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByRole('button', { name: /create patient/i }));

    await waitFor(() => {
      expect(screen.getByText('Full name is required')).toBeInTheDocument();
      expect(screen.getByText('Age is required')).toBeInTheDocument();
      expect(screen.getByText('Gender is required')).toBeInTheDocument();
      expect(screen.getByText('Phone number is required')).toBeInTheDocument();
    });

    expect(api.createPatient).not.toHaveBeenCalled();
  });
});
