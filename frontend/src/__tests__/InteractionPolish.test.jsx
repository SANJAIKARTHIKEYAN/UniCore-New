import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '@testing-library/jest-dom/vitest';
import AdminSidebar from '../components/admin/AdminSidebar.jsx';
import Navbar from '../components/Navbar.jsx';
import SmoothSize from '../components/shared/SmoothSize.jsx';
import AdminDepartments from '../pages/admin/AdminDepartments.jsx';
import { api } from '../services/api';

vi.mock('../services/api', () => ({
  api: { getAdminDepartments: vi.fn() },
}));

const currentUser = { name:'Demo administrator', email:'admin@unicore.edu', role:'ADMIN' };

describe('Interaction polish', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.dataset.uiMotion = 'on';
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches:false, addEventListener:vi.fn(), removeEventListener:vi.fn() })));
  });
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete document.documentElement.dataset.uiMotion; });

  it('opens the desktop rail with the header control and closes it on Escape', () => {
    render(<><Navbar currentUser={currentUser}/><AdminSidebar activeTab="dashboard" currentUser={currentUser} onTabChange={vi.fn()}/></>);
    const toggle = screen.getByRole('button', {name:'Toggle Navigation Menu'});
    const nav = screen.getByRole('complementary', {name:'Admin Portal Navigation'});
    expect(nav).not.toHaveClass('expanded');
    fireEvent.click(toggle);
    expect(nav).toHaveClass('expanded');
    expect(toggle).toHaveAttribute('aria-expanded','true');
    fireEvent.keyDown(window,{key:'Escape'});
    expect(nav).not.toHaveClass('expanded');
    expect(toggle).toHaveAttribute('aria-expanded','false');
  });

  it('opens a mobile drawer and navigates without touching desktop state', () => {
    vi.stubGlobal('matchMedia',vi.fn(query=>({matches:query.includes('max-width'),addEventListener:vi.fn(),removeEventListener:vi.fn()})));
    const navigate=vi.fn();
    render(<><Navbar currentUser={currentUser}/><AdminSidebar activeTab="dashboard" currentUser={currentUser} onTabChange={navigate}/></>);
    fireEvent.click(screen.getByRole('button',{name:'Toggle Navigation Menu'}));
    const drawer=screen.getByRole('dialog',{name:'Admin Mobile Navigation'});
    expect(drawer).toHaveClass('open');
    fireEvent.click(within(drawer).getByRole('button',{name:'Departments & Setup'}));
    expect(navigate).toHaveBeenCalledWith('departments');
    expect(drawer).toHaveClass('closing');
    expect(drawer).toHaveAttribute('aria-hidden','true');
  });

  it('retargets the measured auth height after the form grows', () => {
    let resize;
    let measured=300;
    vi.stubGlobal('ResizeObserver',class { constructor(cb){resize=cb;} observe(){} disconnect(){} });
    const spy=vi.spyOn(Element.prototype,'getBoundingClientRect').mockImplementation(()=>({height:measured}));
    const { container,rerender }=render(<SmoothSize><div>Login</div></SmoothSize>);
    const box=container.querySelector('.auth-size-viewport');
    expect(box.style.height).toBe('300px');
    measured=490;
    rerender(<SmoothSize><div>Activation</div></SmoothSize>);
    act(()=>resize());
    expect(box.style.height).toBe('490px');
    spy.mockRestore();
  });

  it('animates real department totals once loaded and preserves zero', async () => {
    api.getAdminDepartments.mockResolvedValue([{id:1,name:'BCA',shortCode:'BCA',active:true},{id:2,name:'BSc',shortCode:'BSC',active:true}]);
    const {container}=render(<AdminDepartments/>);
    await screen.findByText('BSc');
    const metrics=[...container.querySelectorAll('.metric-card .crystal-count')];
    expect(metrics.map(el=>el.querySelector('.crystal-count-final').textContent)).toEqual(['2','2','0']);
    expect(metrics[0]).toHaveAttribute('data-counting');
    expect(metrics[1]).toHaveAttribute('data-counting');
    expect(metrics[2]).not.toHaveAttribute('data-counting');
  });
});
