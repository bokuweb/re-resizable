import * as React from 'react';
import { Resizable } from '../src';
import { style } from './style';

export default { title: 'size' };

export const Percentage = () => <Size />;

class Size extends React.Component {
  state = {
    width: '30%',
    height: '20%',
  };
  constructor(props: any) {
    super(props);
  }

  render() {
    return (
      <Resizable
        style={style}
        size={this.state}
        onResizeStop={(e, direction, ref, d) => {
          this.setState({
            width: ref.style.width,
            height: ref.style.height,
          });
        }}
      >
        001
      </Resizable>
    );
  }
}
