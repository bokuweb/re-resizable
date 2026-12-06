import * as React from 'react';
import { Resizable } from '../src';
import { StoryObj } from '@storybook/react-vite';
import { style } from './style';

export default { title: 'scaled' };

export const Half: StoryObj = {
  name: 'half',
  render: () => (
    <div style={{ transform: 'scale(0.5)', transformOrigin: '0 0' }}>
      <Resizable
        scale={0.5}
        style={style}
        defaultSize={{
          width: 200,
          height: 200,
        }}
      >
        transform: scale(0.5)
      </Resizable>
    </div>
  ),
};
