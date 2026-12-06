/* eslint-disable */

import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'vw vh' };

export const Vw: StoryObj = {
  name: 'vw',
  render: () => (
    <Resizable style={style} defaultSize={{ width: '50vw', height: '50vw' }}>
      001
    </Resizable>
  ),
};

export const Vh: StoryObj = {
  name: 'vh',
  render: () => (
    <Resizable style={style} defaultSize={{ width: '50vh', height: '50vh' }}>
      001
    </Resizable>
  ),
};
