import Svg, {
  Defs, LinearGradient, RadialGradient,
  Stop, Rect, Circle, Path
} from 'react-native-svg';

export default function CelestialSky() {
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 360 240"
      preserveAspectRatio="xMidYMid slice"
    >
      <Defs>
        <LinearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#030B17" />
          <Stop offset="1" stopColor="#075985" />
        </LinearGradient>
        <RadialGradient id="glow">
          <Stop offset="0" stopColor="#22D3EE" stopOpacity="0.5" />
          <Stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
        </RadialGradient>
        <RadialGradient id="moon" cx="35%" cy="30%" r="80%">
          <Stop offset="0" stopColor="#ECFEFF" />
          <Stop offset="0.5" stopColor="#67E8F9" />
          <Stop offset="1" stopColor="#0E7490" />
        </RadialGradient>
      </Defs>

      <Rect width="360" height="240" fill="url(#sky)" />

      {Array.from({ length: 85 }, (_, i) => (
        <Circle
          key={i}
          cx={(i * 73 + 17) % 360}
          cy={(i * 31 + 9) % 190}
          r={i % 7 === 0 ? 1.5 : 0.6}
          fill="#CFFAFE"
          opacity={i % 3 === 0 ? 0.9 : 0.4}
        />
      ))}

      <Circle cx="275" cy="75" r="100" fill="url(#glow)" />
      <Circle cx="275" cy="75" r="53" fill="url(#moon)" />
      <Circle cx="258" cy="60" r="12" fill="#0891B2" opacity="0.15" />
      <Circle cx="291" cy="87" r="18" fill="#155E75" opacity="0.12" />

      <Path
        d="M0 215 L55 160 L100 194 L170 145 L215 190 L280 125 L320 175 L360 145 V240 H0Z"
        fill="#12435B"
      />
      <Path
        d="M0 220 L75 188 L120 212 L190 178 L240 210 L310 168 L360 204 V240 H0Z"
        fill="#092638"
      />
      <Path
        d="M0 230 L70 213 L140 230 L220 208 L290 224 L360 215 V240 H0Z"
        fill="#030B17"
      />
    </Svg>
  );
}
