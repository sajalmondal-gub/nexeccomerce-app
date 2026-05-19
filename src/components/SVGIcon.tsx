import React from 'react';
import Svg, { Path, Circle, Rect } from 'react-native-svg';

interface SVGIconProps {
  name: string;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export const SVGIcon: React.FC<SVGIconProps> = ({
  name,
  size = 24,
  color = '#f8fafc',
  strokeWidth = 2
}) => {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: color,
    strokeWidth: strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  switch (name) {
    case 'home':
      return (
        <Svg {...props}>
          <Path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <Path d="M9 22V12h6v10" />
        </Svg>
      );
    case 'search':
      return (
        <Svg {...props}>
          <Circle cx="11" cy="11" r="8" />
          <Path d="M21 21l-4.35-4.35" />
        </Svg>
      );
    case 'cart':
      return (
        <Svg {...props}>
          <Circle cx="9" cy="21" r="1" />
          <Circle cx="20" cy="21" r="1" />
          <Path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </Svg>
      );
    case 'user':
      return (
        <Svg {...props}>
          <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <Circle cx="12" cy="7" r="4" />
        </Svg>
      );
    case 'star':
      return (
        <Svg {...props} fill={color} strokeWidth={1}>
          <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </Svg>
      );
    case 'star-empty':
      return (
        <Svg {...props}>
          <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </Svg>
      );
    case 'trash':
      return (
        <Svg {...props}>
          <Path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6" />
        </Svg>
      );
    case 'plus':
      return (
        <Svg {...props}>
          <Path d="M12 5v14M5 12h14" />
        </Svg>
      );
    case 'minus':
      return (
        <Svg {...props}>
          <Path d="M5 12h14" />
        </Svg>
      );
    case 'logout':
      return (
        <Svg {...props}>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
        </Svg>
      );
    case 'check':
      return (
        <Svg {...props}>
          <Path d="M20 6L9 17l-5-5" />
        </Svg>
      );
    case 'close':
      return (
        <Svg {...props}>
          <Path d="M18 6L6 18M6 6l12 12" />
        </Svg>
      );
    case 'chevron-right':
      return (
        <Svg {...props}>
          <Path d="M9 18l6-6-6-6" />
        </Svg>
      );
    case 'chevron-left':
      return (
        <Svg {...props}>
          <Path d="M15 18l-6-6 6-6" />
        </Svg>
      );
    case 'tag':
      return (
        <Svg {...props}>
          <Path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
          <Path d="M7 7h.01" />
        </Svg>
      );
    case 'bolt':
      return (
        <Svg {...props}>
          <Path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </Svg>
      );
    case 'music':
      return (
        <Svg {...props}>
          <Path d="M9 18V5l12-2v13" />
          <Circle cx="6" cy="18" r="3" />
          <Circle cx="18" cy="16" r="3" />
        </Svg>
      );
    case 'watch':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="7" />
          <Path d="M12 9v3l1.5 1.5" />
          <Path d="M12 2v3M12 19v3" />
        </Svg>
      );
    case 'shirt':
    case 'hanger':
      return (
        <Svg {...props}>
          <Path d="M2 17l10-8 10 8M12 9V5a2 2 0 0 1 2-2M2 17h20" />
        </Svg>
      );
    case 'filter':
      return (
        <Svg {...props}>
          <Path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />
        </Svg>
      );
    case 'card':
      return (
        <Svg {...props}>
          <Rect x="2" y="5" width="20" height="14" rx="2" />
          <Path d="M2 10h20" />
        </Svg>
      );
    case 'clock':
      return (
        <Svg {...props}>
          <Circle cx="12" cy="12" r="10" />
          <Path d="M12 6v6l4 2" />
        </Svg>
      );
    case 'bag':
    default:
      return (
        <Svg {...props}>
          <Path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <Path d="M3 6h18" />
          <Path d="M16 10a4 4 0 0 1-8 0" />
        </Svg>
      );
  }
};
export default SVGIcon;
