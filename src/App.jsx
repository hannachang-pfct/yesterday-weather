import { useState, useEffect } from 'react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts'

const WMO_DESCRIPTIONS = {
  0: '맑음',
  1: '대체로 맑음',
  2: '약간 흐림',
  3: '흐림',
  45: '안개',
  48: '짙은 안개',
  51: '가벼운 이슬비',
  53: '이슬비',
  55: '짙은 이슬비',
  61: '가벼운 비',
  63: '비',
  65: '강한 비',
  71: '가벼운 눈',
  73: '눈',
  75: '강한 눈',
  80: '소나기',
  81: '소나기',
  82: '강한 소나기',
  95: '뇌우',
  96: '우박 뇌우',
  99: '강한 우박 뇌우',
}

const WMO_ICONS = {
  0: '☀️',
  1: '🌤️',
  2: '⛅',
  3: '☁️',
  45: '🌫️',
  48: '🌫️',
  51: '🌦️',
  53: '🌧️',
  55: '🌧️',
  61: '🌧️',
  63: '🌧️',
  65: '🌧️',
  71: '🌨️',
  73: '🌨️',
  75: '🌨️',
  80: '🌦️',
  81: '🌧️',
  82: '🌧️',
  95: '⛈️',
  96: '⛈️',
  99: '⛈️',
}

function getAdvice(diff, todayMax, todayMin, todayWind) {
  const windy = todayWind >= 10
  const veryWindy = todayWind >= 15
  const bigSwing = todayMax - todayMin >= 12

  const outfit = todayMax >= 28 ? '반팔 반바지'
    : todayMax >= 23 ? '반팔이나 얇은 셔츠'
    : todayMax >= 17 ? '가디건이나 얇은 겉옷'
    : todayMax >= 10 ? '자켓이나 니트'
    : '패딩급 아우터'

  // 바람 + 일교차 콤보
  if (windy && bigSwing) {
    return '바람 + 일교차 콤보.\n낮엔 따뜻해도 저녁엔 갑자기 추워지는 구간.\n바람 막는 겉옷 꼭 챙겨'
  }

  // 바람이 강한 날: 바람 중심 코멘트
  if (veryWindy && diff >= -1) {
    return '기온은 어제랑 비슷한데 바람이 세서 체감은 훨씬 추워.\n바람 막는 겉옷 필수'
  }
  if (veryWindy) {
    return '바람이 많이 불어서 체감은 숫자보다 훨씬 춥다.\n두꺼운 옷보다 바람 막는 자켓이 오늘 핵심임'
  }
  if (windy && diff <= -2) {
    return '어제보다 기온도 떨어지고 바람까지 부니까 체감 꽤 추워.\n바람 막아주는 아우터 꺼내'
  }
  if (windy && diff >= 2) {
    return `기온은 올랐는데 바람이 좀 불어.\n${outfit} 입되, 바람 막는 걸로 골라`
  }
  if (windy) {
    return '기온은 비슷한데 바람 때문에 쌀쌀하게 느낄 수 있어.\n두꺼운 옷보다 바람 막는 자켓이 오늘 핵심임'
  }

  // 바람 없는 날: 기온 차이 중심 코멘트
  if (diff <= -7) {
    return `어제 얇게 입고 다녔으면 오늘 후회해.\n${outfit} 필수야`
  }
  if (diff <= -4) {
    return '어제 가디건으로 버텼으면 오늘은 아우터 꺼내야 해'
  }
  if (diff <= -2) {
    return '어제보다 체감 살짝 떨어져.\n한 겹 더 걸치고 나가'
  }
  if (diff >= 7) {
    return `어제 그 옷 입으면 땀 난다.\n${outfit}로 과감하게 줄여`
  }
  if (diff >= 4) {
    return `어제보다 확 풀려.\n겉옷 벗고 ${outfit}면 딱이야`
  }
  if (diff >= 2) {
    return '어제보다 좀 풀렸어. 한 겹 줄여도 괜찮아'
  }

  // -1 ~ +1: 비슷
  if (bigSwing) {
    return `아침은 쌀쌀, 낮엔 ${outfit} 고민되는 구간이야.\n걸칠 거 하나 챙겨`
  }
  return '어제랑 비슷한 느낌, 어제 입은 거 그대로 입어도 됨'
}

function WeatherCard({ label, labelColor, data }) {
  const icon = WMO_ICONS[data.weatherCode] ?? '🌡️'
  const desc = WMO_DESCRIPTIONS[data.weatherCode] ?? '알 수 없음'

  return (
    <div className="flex-1 rounded-2xl bg-gray-900/80 backdrop-blur-sm shadow-lg p-6 flex flex-col items-center gap-3 border border-gray-700">
      <span className={`text-sm font-semibold px-3 py-1 rounded-full ${labelColor}`}>
        {label}
      </span>
      <div className="text-6xl">{icon}</div>
      <p className="text-lg font-medium text-gray-300">{desc}</p>
      <p className="text-4xl font-bold text-white">
        {data.apparentTempMax.toFixed(1)}°
      </p>
      <p className="text-sm text-gray-400">체감 최고</p>
      <div className="w-full grid grid-cols-3 gap-3 mt-2 text-sm">
        <Stat label="최고" value={`${data.tempMax.toFixed(1)}°`} />
        <Stat label="최저" value={`${data.tempMin.toFixed(1)}°`} />
        <Stat label="체감 최저" value={`${data.apparentTempMin.toFixed(1)}°`} />
        <Stat label="강수확률" value={`${data.precipProb}%`} />
        <Stat label="최대풍속" value={`${data.windSpeed.toFixed(0)}m/s`} />
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="bg-gray-700/50 rounded-lg p-2 text-center">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-semibold text-gray-200">{value}</p>
    </div>
  )
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return `${d.getMonth() + 1}/${d.getDate()}`
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const d = payload[0].payload
  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-semibold text-gray-200 mb-1">{d.label}</p>
      <p className="text-orange-500">최고 체감: {d.max.toFixed(1)}°</p>
      <p className="text-blue-500">최저 체감: {d.min.toFixed(1)}°</p>
    </div>
  )
}

function HighlightTick({ x, y, payload, yesterdayLabel, todayLabel }) {
  const isYesterday = payload.value === yesterdayLabel
  const isToday = payload.value === todayLabel
  const isHighlight = isYesterday || isToday

  return (
    <g transform={`translate(${x},${y})`}>
      {isHighlight && (
        <rect
          x={-18} y={2} width={36} height={18} rx={4}
          fill={isToday ? '#2563eb' : '#6b7280'}
          opacity={0.15}
        />
      )}
      <text
        x={0} y={14}
        textAnchor="middle"
        fontSize={isHighlight ? 11 : 12}
        fontWeight={isHighlight ? 700 : 400}
        fill={isToday ? '#2563eb' : isYesterday ? '#6b7280' : '#9ca3af'}
      >
        {payload.value}
      </text>
    </g>
  )
}

function TrendChart({ chartData, yesterdayDate, todayDate }) {
  const yLabel = formatDateLabel(yesterdayDate)
  const tLabel = formatDateLabel(todayDate)

  return (
    <div className="mt-6 rounded-2xl bg-gray-900/80 backdrop-blur-sm shadow-lg p-6 border border-gray-700">
      <h2 className="text-lg font-bold text-white mb-4 text-center">
        2주 체감온도 흐름
      </h2>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.4} />
          <XAxis
            dataKey="label"
            tick={<HighlightTick yesterdayLabel={yLabel} todayLabel={tLabel} />}
            tickLine={false}
            axisLine={{ stroke: '#d1d5db' }}
          />
          <YAxis
            tick={{ fontSize: 12, fill: '#9ca3af' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}°`}
            domain={['dataMin - 2', 'dataMax + 2']}
          />
          <Tooltip content={<ChartTooltip />} />
          <ReferenceLine
            x={yLabel}
            stroke="#6b7280"
            strokeWidth={1.5}
            strokeDasharray="4 4"
            label={{ value: '어제', position: 'top', fontSize: 11, fontWeight: 600, fill: '#6b7280' }}
          />
          <ReferenceLine
            x={tLabel}
            stroke="#ffffff"
            strokeWidth={2}
            label={{ value: '오늘', position: 'top', fontSize: 11, fontWeight: 700, fill: '#ffffff' }}
          />
          <Line
            type="monotone"
            dataKey="max"
            stroke="#f97316"
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props
              const isHighlight = payload.date === yesterdayDate || payload.date === todayDate
              return (
                <circle
                  key={payload.date + '-max'}
                  cx={cx}
                  cy={cy}
                  r={isHighlight ? 5 : 3}
                  fill={isHighlight ? '#f97316' : '#fff'}
                  stroke="#f97316"
                  strokeWidth={2}
                />
              )
            }}
            name="체감 최고"
          />
          <Line
            type="monotone"
            dataKey="min"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={(props) => {
              const { cx, cy, payload } = props
              const isHighlight = payload.date === yesterdayDate || payload.date === todayDate
              return (
                <circle
                  key={payload.date + '-min'}
                  cx={cx}
                  cy={cy}
                  r={isHighlight ? 5 : 3}
                  fill={isHighlight ? '#3b82f6' : '#fff'}
                  stroke="#3b82f6"
                  strokeWidth={2}
                />
              )
            }}
            name="체감 최저"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex justify-center gap-6 mt-2 text-xs text-gray-400">
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-0.5 bg-orange-500 rounded" /> 체감 최고
        </span>
        <span className="flex items-center gap-1">
          <span className="inline-block w-3 h-0.5 bg-blue-500 rounded" /> 체감 최저
        </span>
      </div>
    </div>
  )
}

export default function App() {
  const [weather, setWeather] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('이 브라우저는 위치 정보를 지원하지 않습니다.')
      setLoading(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords
          const params = new URLSearchParams({
            latitude,
            longitude,
            daily: [
              'temperature_2m_max',
              'temperature_2m_min',
              'apparent_temperature_max',
              'apparent_temperature_min',
              'precipitation_probability_max',
              'weather_code',
              'windspeed_10m_max',
            ].join(','),
            past_days: '7',
            forecast_days: '7',
            timezone: 'auto',
          })

          const res = await fetch(
            `https://api.open-meteo.com/v1/forecast?${params}`
          )
          if (!res.ok) throw new Error('날씨 데이터를 가져오지 못했습니다.')
          const json = await res.json()
          const d = json.daily

          // past_days=7, forecast_days=7 → 총 14일, index 6=어제, 7=오늘
          const yi = 6
          const ti = 7

          // API returns km/h → convert to m/s
          const toMs = (kmh) => kmh / 3.6

          const buildDay = (i) => ({
            tempMax: d.temperature_2m_max[i],
            tempMin: d.temperature_2m_min[i],
            apparentTempMax: d.apparent_temperature_max[i],
            apparentTempMin: d.apparent_temperature_min[i],
            precipProb: d.precipitation_probability_max[i],
            weatherCode: d.weather_code[i],
            windSpeed: toMs(d.windspeed_10m_max[i]),
            date: d.time[i],
          })

          const chartData = d.time.map((date, i) => ({
            date,
            label: formatDateLabel(date),
            max: d.apparent_temperature_max[i],
            min: d.apparent_temperature_min[i],
          }))

          setWeather({
            yesterday: buildDay(yi),
            today: buildDay(ti),
            chartData,
          })
        } catch (e) {
          setError(e.message)
        } finally {
          setLoading(false)
        }
      },
      () => {
        setError('위치 정보를 가져올 수 없습니다. 위치 권한을 허용해주세요.')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 10000 }
    )
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="text-5xl mb-4 animate-bounce">🌤️</div>
          <p className="text-gray-300 text-lg">위치를 확인하는 중...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black p-4">
        <div className="bg-gray-900 rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="text-5xl mb-4">😥</div>
          <p className="text-red-400">{error}</p>
        </div>
      </div>
    )
  }

  const { yesterday, today, chartData } = weather
  const diff = Math.round(today.apparentTempMax - yesterday.apparentTempMax)

  return (
    <div className="min-h-screen bg-black p-4 sm:p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-center text-white mb-1">
          어제 vs 오늘 날씨
        </h1>
        <p className="text-center text-gray-400 mb-6 text-sm">
          {yesterday.date} → {today.date}
        </p>

        <div className="relative bg-white/10 border border-white/20 backdrop-blur-md rounded-2xl px-6 py-4 mb-6 text-center shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
          <p className="text-lg font-medium text-gray-100 whitespace-pre-line">
            {getAdvice(diff, today.tempMax, today.tempMin, today.windSpeed)}
          </p>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 bg-white/10 border-r border-b border-white/20" />
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <WeatherCard
            label="어제 (관측)"
            labelColor="bg-gray-600 text-gray-200"
            data={yesterday}
          />
          <WeatherCard
            label="오늘 (예보)"
            labelColor="bg-blue-900 text-blue-200"
            data={today}
          />
        </div>

        <TrendChart
          chartData={chartData}
          yesterdayDate={yesterday.date}
          todayDate={today.date}
        />
      </div>
    </div>
  )
}
