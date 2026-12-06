import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'flex' };

export const Default: StoryObj = {
  name: 'default',
  render: () => (
    <div style={{ display: 'flex' }}>
      <Resizable style={style}>001</Resizable>
      <Resizable style={style}>002</Resizable>
    </div>
  ),
};

export const FlexRow: StoryObj = {
  name: 'flex row',
  render: () => (
    <div style={{ display: 'flex' }}>
      <Resizable style={{ ...style, flexBasis: '100px' }}>001</Resizable>
      <Resizable style={{ ...style, flexBasis: '100px' }}>002</Resizable>
    </div>
  ),
};

export const FlexColumn: StoryObj = {
  name: 'flex column',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <Resizable style={{ ...style, flexBasis: '100px' }}>001</Resizable>
      <Resizable style={{ ...style, flexBasis: '100px' }}>002</Resizable>
    </div>
  ),
};
