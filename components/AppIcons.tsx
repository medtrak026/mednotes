// components/AppIcons.tsx
//
// Custom SVG icons that match the v17 prototype exactly. The shipped app was
// using generic Ionicons which gave a wildly different look from the design.
// These match v17's "outline + 12% opacity fill underneath" style with a
// matching "filled" variant for active tab state.

import { memo } from 'react';
import Svg, { Circle, Path, Rect, G } from 'react-native-svg';

interface IconProps {
  size?:    number;
  color?:   string;
  active?:  boolean;
}

function _HomeIcon({ size = 24, color = '#94A3B8', active = false }: IconProps) {
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z" fill={color}/>
        <Path d="M9 21v-7h6v7" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z" fill={color} opacity={0.15}/>
      <Path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H5a1 1 0 01-1-1V9.5z" stroke={color} strokeWidth="1.8" strokeLinejoin="round"/>
      <Path d="M9 21v-7h6v7" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </Svg>
  );
}

function _PlusIcon({ size = 24, color = '#94A3B8', active = false }: IconProps) {
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="9" fill={color}/>
        <Path d="M12 8v8M8 12h8" stroke="white" strokeWidth="2.2" strokeLinecap="round"/>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="9" fill={color} opacity={0.12}/>
      <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="1.8"/>
      <Path d="M12 8v8M8 12h8" stroke={color} strokeWidth="2" strokeLinecap="round"/>
    </Svg>
  );
}

function _PillIcon({ size = 24, color = '#94A3B8', active = false }: IconProps) {
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3.5" y="9" width="8.5" height="6" rx="3" fill={color}/>
        <Rect x="3.5" y="9" width="17" height="6" rx="3" stroke={color} strokeWidth="1.8"/>
        <Path d="M12 9v6" stroke={color} strokeWidth="1.8"/>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3.5" y="9" width="17" height="6" rx="3" fill={color} opacity={0.12}/>
      <Rect x="3.5" y="9" width="17" height="6" rx="3" stroke={color} strokeWidth="1.8"/>
      <Path d="M12.5 9v6" stroke={color} strokeWidth="1.8"/>
    </Svg>
  );
}

function _ChartIcon({ size = 24, color = '#94A3B8', active = false }: IconProps) {
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Rect x="3" y="12" width="4" height="9" rx="1.5" fill={color}/>
        <Rect x="10" y="7" width="4" height="14" rx="1.5" fill={color}/>
        <Rect x="17" y="4" width="4" height="17" rx="1.5" fill={color}/>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="12" width="4" height="9" rx="1.5" fill={color} opacity={0.3}/>
      <Rect x="10" y="7" width="4" height="14" rx="1.5" fill={color} opacity={0.6}/>
      <Rect x="17" y="4" width="4" height="17" rx="1.5" fill={color}/>
    </Svg>
  );
}

function _SettingsIcon({ size = 24, color = '#94A3B8', active = false }: IconProps) {
  if (active) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <G>
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 8a4 4 0 100 8 4 4 0 000-8zm-2 4a2 2 0 114 0 2 2 0 01-4 0z"
            fill={color}
          />
          <Path
            d="M10.29 2.29A1 1 0 0111 2h2a1 1 0 01.99.87l.22 1.58a7.1 7.1 0 011.32.77l1.49-.6A1 1 0 0118.1 5l1 1.73a1 1 0 01-.27 1.3l-1.27.95v1.04l1.27.95A1 1 0 0119.1 12l-1 1.73a1 1 0 01-1.07.38l-1.49-.6c-.4.29-.85.54-1.32.77l-.22 1.58A1 1 0 0113 17h-2a1 1 0 01-.99-.87l-.22-1.58a7.1 7.1 0 01-1.32-.77l-1.49.6A1 1 0 015.9 14l-1-1.73a1 1 0 01.27-1.3l1.27-.95V9.98l-1.27-.95A1 1 0 014.9 7.73L5.9 6a1 1 0 011.07-.38l1.49.6c.4-.29.85-.54 1.32-.77l.22-1.58z"
            fill={color}
          />
        </G>
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="1.8"/>
      <Path
        d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
        stroke={color}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </Svg>
  );
}


// Memoised exports, the tab bar re-mounts these icons on every navigation
// event, so memoising on (color, size, active) avoids re-creating SVG nodes
// when nothing visible has changed.
export const HomeIcon     = memo(_HomeIcon);
export const PlusIcon     = memo(_PlusIcon);
export const PillIcon     = memo(_PillIcon);
export const ChartIcon    = memo(_ChartIcon);
export const SettingsIcon = memo(_SettingsIcon);
