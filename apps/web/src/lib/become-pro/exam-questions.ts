export interface Question {
  question: string
  options: string[]
  correct: number
  explanation: string
}

export const rsiQuestions: Question[] = [
  {
    question: 'What does RSI stand for?',
    options: ['Really Simple Indicator', 'Relative Strength Index', 'Rapid Signal Indicator', 'Random Stock Info'],
    correct: 1,
    explanation: 'RSI stands for Relative Strength Index - it measures how "strong" or "weak" price movements are!'
  },
  {
    question: 'When RSI is above 70, what does it mean?',
    options: ['The coin is too cheap (buy time!)', 'The coin is perfectly balanced', 'The coin is too expensive (might drop soon)', 'Nothing special'],
    correct: 2,
    explanation: 'RSI above 70 means the coin is "overbought" - like when something is too hot and needs to cool down!'
  },
  {
    question: 'When RSI is below 30, what should you think?',
    options: ['Time to sell everything!', 'The coin is oversold - might be a buying opportunity', 'The coin is dead', 'RSI is broken'],
    correct: 1,
    explanation: 'RSI below 30 means oversold - like finding something on a big sale! Could be a good time to buy.'
  },
  {
    question: 'What is the RSI scale range?',
    options: ['0 to 50', '0 to 100', '-100 to +100', '1 to 10'],
    correct: 1,
    explanation: 'RSI ranges from 0 to 100, just like a percentage or a video game health bar!'
  },
  {
    question: 'If price goes up but RSI goes down, what might happen?',
    options: ['Nothing special', 'Prices will keep going up forever', 'This is a warning sign - trend might reverse', 'Your chart is broken'],
    correct: 2,
    explanation: 'This is called divergence - when price and RSI disagree, watch out! The trend might change soon.'
  },
  {
    question: 'What time period is most commonly used for RSI?',
    options: ['7 days', '14 days', '30 days', '100 days'],
    correct: 1,
    explanation: '14 days (or 14 periods) is the standard RSI setting that most traders use!'
  },
  {
    question: 'When RSI crosses above 50, what does it suggest?',
    options: ['Bearish momentum', 'Bullish momentum starting', 'Time to panic', 'Nothing'],
    correct: 1,
    explanation: 'RSI crossing above 50 is like switching from defense to offense - bullish momentum is building!'
  },
  {
    question: 'Can you use RSI on any timeframe?',
    options: ['Only on daily charts', 'Only on hourly charts', 'Yes, any timeframe!', 'No, RSI only works on weekly charts'],
    correct: 2,
    explanation: 'RSI works on ANY timeframe - 1 minute, 1 hour, 1 day, 1 week - you choose!'
  },
  {
    question: 'What does RSI measure?',
    options: ['Volume', 'Price momentum and speed', 'Number of traders', 'Market cap'],
    correct: 1,
    explanation: 'RSI measures the momentum and speed of price changes - how fast and strong prices are moving!'
  },
  {
    question: 'For your trading bot, when should it buy based on RSI?',
    options: ['When RSI > 70', 'When RSI < 30', 'When RSI = 50', 'Never use RSI for bots'],
    correct: 1,
    explanation: 'Tell your bot to buy when RSI drops below 30 (oversold) - that\'s when bargains appear!'
  }
]

export const macdQuestions: Question[] = [
  {
    question: 'What does MACD stand for?',
    options: ['Moving Average Convergence Divergence', 'My Awesome Crypto Dashboard', 'Market Analysis Cloud Data', 'Money And Coin Detector'],
    correct: 0,
    explanation: 'MACD = Moving Average Convergence Divergence. It shows when two moving averages come together or spread apart!'
  },
  {
    question: 'MACD has how many main parts?',
    options: ['1 line', '2 lines and bars', '5 lines', 'Just bars'],
    correct: 1,
    explanation: 'MACD has 2 lines (fast and slow) plus histogram bars showing the distance between them!'
  },
  {
    question: 'When the MACD line crosses ABOVE the signal line, what does it mean?',
    options: ['Sell signal', 'Buy signal - bullish!', 'Do nothing', 'The chart is broken'],
    correct: 1,
    explanation: 'When the fast line crosses above the slow line, it\'s like a race car taking the lead - buy signal!'
  },
  {
    question: 'What do the MACD histogram bars show?',
    options: ['Volume', 'Price', 'Distance between the two lines', 'Number of trades'],
    correct: 2,
    explanation: 'The bars show how far apart the fast and slow lines are - taller bars = stronger trend!'
  },
  {
    question: 'When MACD crosses the zero line going up, what does it suggest?',
    options: ['Nothing', 'Bearish trend starting', 'Bullish trend starting', 'Time to close all trades'],
    correct: 2,
    explanation: 'Crossing above zero is a strong bullish signal - the trend is shifting to the upside!'
  },
  {
    question: 'What color is typically the faster MACD line?',
    options: ['Red', 'Blue', 'Green', 'Yellow'],
    correct: 1,
    explanation: 'The MACD line (faster) is usually blue, and the signal line (slower) is usually red or orange!'
  },
  {
    question: 'MACD works best in which market condition?',
    options: ['Sideways choppy markets', 'Trending markets (up or down)', 'Only bull markets', 'Only bear markets'],
    correct: 1,
    explanation: 'MACD loves trends! It works best when prices are clearly going up or down, not bouncing around.'
  },
  {
    question: 'What are the standard MACD settings?',
    options: ['5, 10, 20', '12, 26, 9', '20, 50, 100', '14, 28, 7'],
    correct: 1,
    explanation: 'The magic numbers are 12, 26, 9 - these are the default settings most traders use!'
  },
  {
    question: 'If MACD shows divergence with price, what should you watch for?',
    options: ['Nothing', 'Possible trend reversal', 'Keep buying', 'Sell everything immediately'],
    correct: 1,
    explanation: 'Divergence is a warning sign - the trend might be getting tired and could reverse soon!'
  },
  {
    question: 'For a trading bot using MACD, when should it sell?',
    options: ['When MACD crosses above signal', 'When MACD crosses below signal', 'When bars are tall', 'Randomly'],
    correct: 1,
    explanation: 'Tell your bot to sell when the MACD line crosses BELOW the signal line - bearish crossover!'
  }
]

export const maQuestions: Question[] = [
  {
    question: 'What does MA stand for?',
    options: ['Market Analysis', 'Moving Average', 'My Account', 'Money Accumulation'],
    correct: 1,
    explanation: 'MA = Moving Average. It averages prices over time to smooth out the bumps!'
  },
  {
    question: 'What does a Moving Average do?',
    options: ['Predicts exact future prices', 'Smooths out price bumps to show the trend', 'Shows volume', 'Counts your profits'],
    correct: 1,
    explanation: 'MA smooths out all the wiggly price movements, like drawing a smooth line through a bumpy road!'
  },
  {
    question: 'When price is ABOVE the MA line, what does it indicate?',
    options: ['Downtrend', 'Uptrend', 'Sideways', 'Market is closed'],
    correct: 1,
    explanation: 'Price above MA = Uptrend! Like climbing uphill - the trend is going up!'
  },
  {
    question: 'What is a "Golden Cross"?',
    options: ['A gold-colored line', 'Short MA crosses above long MA (bullish!)', 'When Bitcoin hits $100k', 'A trading mistake'],
    correct: 1,
    explanation: 'Golden Cross = Short MA crosses above long MA. It\'s a super bullish signal that traders love!'
  },
  {
    question: 'What is a "Death Cross"?',
    options: ['Short MA crosses below long MA (bearish!)', 'When you lose all your money', 'A red line', 'End of trading'],
    correct: 0,
    explanation: 'Death Cross = Short MA crosses below long MA. It\'s a bearish signal warning prices might drop.'
  },
  {
    question: 'Which MA reacts faster to price changes?',
    options: ['SMA (Simple)', 'EMA (Exponential)', 'They\'re the same', 'Neither moves'],
    correct: 1,
    explanation: 'EMA reacts faster because it gives more weight to recent prices - like a sports car vs a truck!'
  },
  {
    question: 'What is a popular MA period for day trading?',
    options: ['5 or 10', '20 or 50', '200', '1000'],
    correct: 1,
    explanation: '20 and 50-period MAs are super popular for day trading - not too fast, not too slow!'
  },
  {
    question: 'What is the 200 MA often called?',
    options: ['The slow turtle', 'The long-term trend line', 'The volume line', 'The profit line'],
    correct: 1,
    explanation: 'The 200 MA is the long-term trend indicator - it shows the big picture direction!'
  },
  {
    question: 'Can MA act as support or resistance?',
    options: ['No, never', 'Yes, price often bounces off MA lines', 'Only on Mondays', 'Only for Bitcoin'],
    correct: 1,
    explanation: 'Yes! MA lines often act like floors (support) or ceilings (resistance) that price bounces off!'
  },
  {
    question: 'For a trading bot, how can you use MA?',
    options: ['Ignore it completely', 'Buy when price crosses above MA', 'Only look at it on weekends', 'Use it to count coins'],
    correct: 1,
    explanation: 'Tell your bot to buy when price crosses above the MA line - that\'s a bullish signal!'
  }
]

export const tripleMaQuestions: Question[] = [
  {
    question: 'How many Moving Averages does Triple MA use?',
    options: ['1', '2', '3', '10'],
    correct: 2,
    explanation: 'Triple MA uses THREE moving averages - fast, medium, and slow - like three friends giving advice!'
  },
  {
    question: 'What is the "perfect stack" in Triple MA?',
    options: ['All lines tangled', 'Fast > Medium > Slow (all going up)', 'All lines going down', 'Lines crossing randomly'],
    correct: 1,
    explanation: 'Perfect stack = Fast on top, Medium in middle, Slow on bottom - like a delicious burger! Super bullish!'
  },
  {
    question: 'Why use THREE MAs instead of just one?',
    options: ['It looks prettier', 'Better confirmation - all 3 must agree', 'To confuse people', 'No reason'],
    correct: 1,
    explanation: 'Three MAs give you confirmation from different timeframes - when all agree, the signal is stronger!'
  },
  {
    question: 'What does the FAST MA represent?',
    options: ['Long-term trend', 'Short-term trend', 'Volume', 'Nothing'],
    correct: 1,
    explanation: 'The fast MA shows the short-term trend - it\'s like the quick bunny that reacts fast!'
  },
  {
    question: 'What does the SLOW MA represent?',
    options: ['Short-term trend', 'Long-term trend', 'Daily prices', 'Your profits'],
    correct: 1,
    explanation: 'The slow MA shows the long-term trend - it\'s like the wise turtle that moves slowly but surely!'
  },
  {
    question: 'Common Triple MA settings might be:',
    options: ['1, 2, 3', '10, 50, 200', '100, 200, 300', '5, 5, 5'],
    correct: 1,
    explanation: '10/50/200 is a popular combo - fast (10), medium (50), and slow (200) periods!'
  },
  {
    question: 'When should you be MOST confident to buy?',
    options: ['When only one line goes up', 'When all 3 MAs are aligned bullish (perfect stack)', 'When lines are crossing', 'Never buy'],
    correct: 1,
    explanation: 'Maximum confidence when ALL THREE are stacked perfectly - that\'s when you know it\'s real!'
  },
  {
    question: 'What if the lines are all tangled and crossing?',
    options: ['Best time to trade', 'Market is choppy - be careful!', 'Guaranteed profits', 'Time to panic'],
    correct: 1,
    explanation: 'Tangled lines = choppy, confusing market. Wait for them to line up before making big moves!'
  },
  {
    question: 'For your bot, when should it enter a trade?',
    options: ['Anytime', 'Only when all 3 MAs align in the same direction', 'When 1 MA looks good', 'Never'],
    correct: 1,
    explanation: 'Tell your bot to wait for all 3 MAs to line up - patience pays off with better, safer signals!'
  },
  {
    question: 'The bigger the space between the MAs, what does it mean?',
    options: ['Weaker trend', 'Stronger trend', 'Nothing', 'Time to sell'],
    correct: 1,
    explanation: 'Wider spacing = stronger trend! Like a highway vs a narrow path - more room means more power!'
  }
]

export const bollingerBandsQuestions: Question[] = [
  {
    question: 'What are Bollinger Bands?',
    options: ['A rock band', 'Three lines showing price volatility', 'A crypto coin', 'Trading hours'],
    correct: 1,
    explanation: 'Bollinger Bands are like elastic bands around price - they expand and contract with volatility!'
  },
  {
    question: 'How many lines make up Bollinger Bands?',
    options: ['1', '2', '3 (upper, middle, lower)', '5'],
    correct: 2,
    explanation: 'There are 3 lines: upper band, middle line (MA), and lower band - like a price sandwich!'
  },
  {
    question: 'When price touches the UPPER band, it usually means:',
    options: ['Buy more!', 'Price is stretched high - might come back down', 'Nothing', 'Sell everything'],
    correct: 1,
    explanation: 'Like a rubber band stretched too far, price at the upper band often snaps back!'
  },
  {
    question: 'When price touches the LOWER band, what might happen?',
    options: ['Price is stretched low - might bounce up', 'Coin is dying', 'Time to panic', 'Nothing'],
    correct: 0,
    explanation: 'Price at the lower band is oversold - like a spring compressed, it might bounce back up!'
  },
  {
    question: 'What does it mean when Bollinger Bands get WIDER?',
    options: ['Low volatility - calm market', 'High volatility - wild price swings!', 'Market is closed', 'Nothing'],
    correct: 1,
    explanation: 'Wide bands = high volatility! Prices are jumping around like crazy - buckle up!'
  },
  {
    question: 'What does it mean when Bollinger Bands get NARROW?',
    options: ['High volatility', 'Low volatility - calm market, big move coming soon!', 'Time to trade a lot', 'Bands are broken'],
    correct: 1,
    explanation: 'Narrow bands = low volatility. It\'s like a calm before the storm - a big move might be coming!'
  },
  {
    question: 'What is the middle line of Bollinger Bands?',
    options: ['A trend line', 'A Moving Average (usually 20-period)', 'A random line', 'The price'],
    correct: 1,
    explanation: 'The middle line is typically a 20-period Simple Moving Average - the center of the action!'
  },
  {
    question: 'What is a "Bollinger Squeeze"?',
    options: ['When someone hugs you', 'When bands get very narrow - big move coming!', 'When you lose money', 'A trading error'],
    correct: 1,
    explanation: 'Bollinger Squeeze = bands get super tight. It\'s like a slingshot pulled back - big move coming!'
  },
  {
    question: 'Can prices stay outside the bands for a while?',
    options: ['Never', 'Yes, in strong trends prices can "walk the bands"', 'Only on Fridays', 'Bands will break'],
    correct: 1,
    explanation: 'In super strong trends, prices can "walk the bands" - staying near the upper or lower edge!'
  },
  {
    question: 'For your bot, what\'s a good Bollinger Band strategy?',
    options: ['Ignore the bands', 'Buy at lower band, sell at upper band', 'Only use one band', 'Trade randomly'],
    correct: 1,
    explanation: 'Buy when price touches the lower band (cheap!) and sell when it touches the upper band (expensive!)!'
  }
]

export const stochasticQuestions: Question[] = [
  {
    question: 'What does the Stochastic oscillator measure?',
    options: ['Volume', 'Where current price is within recent range', 'Number of trades', 'Your profit'],
    correct: 1,
    explanation: 'Stochastic shows where the current price is compared to the recent high/low range - like a percentage bar!'
  },
  {
    question: 'Stochastic scale ranges from:',
    options: ['0 to 50', '0 to 100', '-100 to +100', '1 to 10'],
    correct: 1,
    explanation: 'Stochastic goes from 0 to 100, just like RSI - it\'s a percentage showing where price is in the range!'
  },
  {
    question: 'When Stochastic is above 80, what does it mean?',
    options: ['Oversold - buy!', 'Overbought - might drop soon', 'Nothing', 'Perfect time to buy'],
    correct: 1,
    explanation: 'Above 80 = overbought! Like a rocket that went too high too fast - might need to come down!'
  },
  {
    question: 'When Stochastic is below 20, what should you think?',
    options: ['Overbought', 'Oversold - might bounce up soon', 'Time to sell', 'Nothing'],
    correct: 1,
    explanation: 'Below 20 = oversold! Like a ball thrown too low - it might bounce back up!'
  },
  {
    question: 'How many lines does Stochastic have?',
    options: ['1', '2 lines (%K fast, %D slow)', '3', '5'],
    correct: 1,
    explanation: 'Stochastic has 2 lines - %K (fast bunny) and %D (slow turtle) that dance together!'
  },
  {
    question: 'When %K crosses ABOVE %D, what signal is it?',
    options: ['Sell signal', 'Buy signal - bullish!', 'Nothing', 'Error'],
    correct: 1,
    explanation: 'When the fast line crosses above the slow line, it\'s a bullish buy signal - momentum is building!'
  },
  {
    question: 'What is a Stochastic "bullish divergence"?',
    options: ['Price drops but Stochastic rises - reversal coming!', 'Both going up', 'Both going down', 'Nothing special'],
    correct: 0,
    explanation: 'Divergence = price and Stochastic disagree. When price drops but Stochastic rises, watch for a bounce!'
  },
  {
    question: 'Stochastic works best in:',
    options: ['Strong trending markets', 'Ranging/sideways markets', 'Only bull markets', 'Never works'],
    correct: 1,
    explanation: 'Stochastic loves range-bound markets where price bounces between support and resistance!'
  },
  {
    question: 'Common Stochastic settings are:',
    options: ['5, 3, 3', '14, 3, 3', '100, 50, 25', '1, 1, 1'],
    correct: 1,
    explanation: 'The magic numbers are 14, 3, 3 - these are the standard settings most traders use!'
  },
  {
    question: 'For your trading bot, when should it buy with Stochastic?',
    options: ['When above 80', 'When below 20 AND %K crosses above %D', 'Anytime', 'Never'],
    correct: 1,
    explanation: 'Tell your bot to buy when Stochastic is oversold (<20) AND the fast line crosses above slow - double confirmation!'
  }
]

export const fibonacciQuestions: Question[] = [
  {
    question: 'What is Fibonacci retracement used for?',
    options: ['Counting coins', 'Finding support/resistance levels', 'Measuring volume', 'Calculating profits'],
    correct: 1,
    explanation: 'Fibonacci levels are like invisible floors and ceilings where price likes to bounce or stop!'
  },
  {
    question: 'Fibonacci levels come from:',
    options: ['Random numbers', 'A special number sequence found in nature', 'Government rules', 'Trading laws'],
    correct: 1,
    explanation: 'Fibonacci comes from a magical number pattern found in nature - like in flowers, shells, and galaxies!'
  },
  {
    question: 'The key Fibonacci retracement levels are:',
    options: ['10%, 50%, 90%', '23.6%, 38.2%, 50%, 61.8%', '5%, 10%, 15%', '0%, 100%'],
    correct: 1,
    explanation: 'The golden levels are 23.6%, 38.2%, 50%, and 61.8% - these are where magic happens!'
  },
  {
    question: 'What is the "Golden Ratio" in Fibonacci?',
    options: ['50%', '61.8%', '100%', '0%'],
    correct: 1,
    explanation: '61.8% is the Golden Ratio - the most powerful Fibonacci level that price respects the most!'
  },
  {
    question: 'How do you draw Fibonacci retracement?',
    options: ['Randomly', 'From recent swing low to swing high (or vice versa)', 'Only on daily charts', 'You can\'t draw it'],
    correct: 1,
    explanation: 'Connect the lowest point to the highest point (or high to low) and Fibonacci draws the magic levels!'
  },
  {
    question: 'When price pulls back in an uptrend, where might it bounce?',
    options: ['Nowhere', 'At Fibonacci support levels like 38.2% or 61.8%', 'At random places', 'Only at 100%'],
    correct: 1,
    explanation: 'In an uptrend, price often bounces off Fibonacci levels like 38.2% or 61.8% before continuing up!'
  },
  {
    question: 'What are Fibonacci extensions used for?',
    options: ['Finding potential profit targets', 'Counting volume', 'Showing time', 'Nothing'],
    correct: 0,
    explanation: 'Fibonacci extensions help you find where price might go NEXT - like setting your profit targets!'
  },
  {
    question: 'Can you use Fibonacci on any timeframe?',
    options: ['Only daily', 'Only weekly', 'Yes, any timeframe!', 'No'],
    correct: 2,
    explanation: 'Fibonacci works on ANY timeframe - 5 minutes, 1 hour, 1 day, 1 week - you choose!'
  },
  {
    question: 'What if price breaks below the 61.8% level in an uptrend?',
    options: ['Nothing happens', 'The uptrend might be failing - watch out!', 'Guaranteed profit', 'Buy more'],
    correct: 1,
    explanation: 'If price breaks the 61.8% Golden Ratio, the trend might be in trouble - be careful!'
  },
  {
    question: 'For your bot, how can you use Fibonacci?',
    options: ['Ignore it', 'Buy at Fibonacci support levels during pullbacks', 'Only look at it once', 'Trade randomly'],
    correct: 1,
    explanation: 'Tell your bot to buy when price pulls back to key Fibonacci levels like 61.8% in an uptrend!'
  }
]

export const volumeQuestions: Question[] = [
  {
    question: 'What does Volume show?',
    options: ['How loud your speakers are', 'How many coins are being traded', 'The price', 'Your profits'],
    correct: 1,
    explanation: 'Volume shows how many coins are being bought and sold - it\'s like counting how many people are in a store!'
  },
  {
    question: 'Why is Volume important?',
    options: ['It\'s not important', 'It confirms if a price move is strong or weak', 'Only for counting', 'It shows time'],
    correct: 1,
    explanation: 'Volume is the fuel! High volume = strong move, low volume = weak move that might not last!'
  },
  {
    question: 'What does HIGH volume during an uptrend mean?',
    options: ['Weak trend', 'Strong trend - lots of buying power!', 'Nothing', 'Time to sell'],
    correct: 1,
    explanation: 'High volume in an uptrend = lots of buyers! It\'s like a party with tons of people - the trend is real!'
  },
  {
    question: 'What does LOW volume during a price move suggest?',
    options: ['Super strong move', 'Weak move - might reverse soon', 'Perfect time to buy', 'Nothing'],
    correct: 1,
    explanation: 'Low volume = not many people interested. It\'s like a party with 2 people - probably won\'t last!'
  },
  {
    question: 'What is a "Volume Spike"?',
    options: ['A weapon', 'Sudden huge volume - something big is happening!', 'Normal volume', 'An error'],
    correct: 1,
    explanation: 'Volume spike = massive trading activity! Like a crowd suddenly rushing in - pay attention!'
  },
  {
    question: 'If price breaks resistance with HIGH volume, what does it mean?',
    options: ['False breakout', 'Strong breakout - likely to continue!', 'Nothing', 'Time to sell'],
    correct: 1,
    explanation: 'Breakout + high volume = real deal! It\'s like breaking through a wall with a tank - powerful!'
  },
  {
    question: 'If price breaks resistance with LOW volume, be careful because:',
    options: ['It\'s guaranteed to work', 'It might be a false breakout - trap!', 'Volume doesn\'t matter', 'Buy more'],
    correct: 1,
    explanation: 'Breakout with low volume = weak! It\'s like breaking through cardboard - might be a fake trap!'
  },
  {
    question: 'What does "Volume precedes price" mean?',
    options: ['Volume is faster than price', 'Volume changes often come before price moves', 'Price is faster', 'They\'re the same'],
    correct: 1,
    explanation: 'Volume often spikes BEFORE big price moves - it\'s like seeing people line up before a store opens!'
  },
  {
    question: 'Where is Volume usually displayed on a chart?',
    options: ['On top of price', 'At the bottom as bars', 'On the side', 'It\'s not shown'],
    correct: 1,
    explanation: 'Volume bars are at the bottom of the chart - tall bars = high volume, short bars = low volume!'
  },
  {
    question: 'For your trading bot, how should it use Volume?',
    options: ['Ignore volume completely', 'Only trade when volume confirms the move', 'Trade on low volume only', 'Volume doesn\'t matter'],
    correct: 1,
    explanation: 'Tell your bot to trade only when volume supports the move - high volume = real, low volume = skip!'
  }
]

export const atrQuestions: Question[] = [
  {
    question: 'What does ATR stand for?',
    options: ['All Time Record', 'Average True Range', 'Automatic Trade Robot', 'Amazing Trading Results'],
    correct: 1,
    explanation: 'ATR = Average True Range. It measures how much a coin typically moves in a day!'
  },
  {
    question: 'What does ATR measure?',
    options: ['Price direction', 'Volatility - how wild the price swings are', 'Volume', 'Your profits'],
    correct: 1,
    explanation: 'ATR measures volatility - how jumpy and wild the price moves. High ATR = wild ride!'
  },
  {
    question: 'If ATR is HIGH, what does it mean?',
    options: ['Calm market', 'High volatility - big price swings!', 'No trading', 'Low risk'],
    correct: 1,
    explanation: 'High ATR = buckle up! Prices are swinging wildly like a rollercoaster - big moves happening!'
  },
  {
    question: 'If ATR is LOW, what does it mean?',
    options: ['High volatility', 'Low volatility - calm, small movements', 'Big moves coming', 'Market closed'],
    correct: 1,
    explanation: 'Low ATR = chill market. Prices are moving slowly and calmly - like a lazy river ride!'
  },
  {
    question: 'Does ATR tell you the price direction?',
    options: ['Yes, it shows up or down', 'No, only the SIZE of moves, not direction', 'Sometimes', 'Only on Mondays'],
    correct: 1,
    explanation: 'ATR doesn\'t care about direction - it just measures how BIG the moves are, not which way!'
  },
  {
    question: 'Why is ATR useful for stop-loss placement?',
    options: ['It\'s not useful', 'It helps set stops based on normal volatility', 'Only for profits', 'Random stops are better'],
    correct: 1,
    explanation: 'ATR helps you set smart stop-losses - wider stops in wild markets, tighter stops in calm markets!'
  },
  {
    question: 'What is a common ATR period setting?',
    options: ['5', '14', '100', '1'],
    correct: 1,
    explanation: 'ATR typically uses 14 periods - it looks at the last 14 candles to calculate average range!'
  },
  {
    question: 'If ATR suddenly increases, what might happen soon?',
    options: ['Nothing', 'Big price move or trend change might be starting', 'Market is ending', 'Time to sleep'],
    correct: 1,
    explanation: 'Rising ATR = volatility increasing! Something big might be brewing - stay alert!'
  },
  {
    question: 'Can you use ATR for position sizing?',
    options: ['No way', 'Yes! Use smaller positions when ATR is high (more risky)', 'Only for Bitcoin', 'ATR has no use'],
    correct: 1,
    explanation: 'Smart traders use smaller positions when ATR is high (riskier) and larger when ATR is low (safer)!'
  },
  {
    question: 'For your trading bot, how can ATR help?',
    options: ['It can\'t help', 'Set dynamic stop-losses and position sizes based on volatility', 'Only for show', 'Delete it'],
    correct: 1,
    explanation: 'Tell your bot to use ATR for smart stops and position sizing - adapt to market conditions!'
  }
]

export const obvQuestions: Question[] = [
  {
    question: 'What does OBV stand for?',
    options: ['On Balance Volume', 'Only Buy Value', 'Original Bitcoin Value', 'Optimal Bot Vision'],
    correct: 0,
    explanation: 'OBV = On Balance Volume. It tracks buying and selling pressure over time!'
  },
  {
    question: 'What does OBV measure?',
    options: ['Price only', 'Cumulative buying and selling pressure', 'Time', 'Nothing useful'],
    correct: 1,
    explanation: 'OBV adds up volume - when price goes up, volume is added; when price drops, volume is subtracted!'
  },
  {
    question: 'If price goes UP and OBV goes UP too, what does it mean?',
    options: ['Weak uptrend', 'Strong healthy uptrend - buyers in control!', 'Bearish signal', 'Nothing'],
    correct: 1,
    explanation: 'Price up + OBV up = strong trend! Buyers are dominating - it\'s like an army marching forward!'
  },
  {
    question: 'What is "bullish divergence" in OBV?',
    options: ['Both going down', 'Price drops but OBV rises - bounce coming!', 'Both going up', 'Nothing special'],
    correct: 1,
    explanation: 'Divergence = disagreement! When price falls but OBV rises, buyers are accumulating - bounce ahead!'
  },
  {
    question: 'What is "bearish divergence" in OBV?',
    options: ['Price rises but OBV falls - reversal warning!', 'Both falling', 'Both rising', 'Nothing'],
    correct: 0,
    explanation: 'Price up but OBV down = warning! It\'s like climbing a mountain but losing energy - might fall soon!'
  },
  {
    question: 'If OBV makes a new high but price doesn\'t, what should you think?',
    options: ['Nothing', 'Bullish - price might follow OBV higher soon!', 'Bearish', 'Market is broken'],
    correct: 1,
    explanation: 'OBV often leads price! When OBV makes new highs, price usually follows - like a scout leading the army!'
  },
  {
    question: 'Does OBV work better on:',
    options: ['Low volume coins', 'High volume liquid coins', 'Any coin equally', 'No coins'],
    correct: 1,
    explanation: 'OBV works best on high-volume coins where there\'s lots of trading activity to track!'
  },
  {
    question: 'What does a flat/sideways OBV during a price rise suggest?',
    options: ['Super bullish', 'Weak rally - might not last (no volume support)', 'Nothing', 'Guaranteed profits'],
    correct: 1,
    explanation: 'Flat OBV during a rally = warning! Price is rising but there\'s no buying pressure - fake pump!'
  },
  {
    question: 'Can OBV help spot accumulation or distribution?',
    options: ['No', 'Yes! Rising OBV = accumulation, falling OBV = distribution', 'Only accumulation', 'Only distribution'],
    correct: 1,
    explanation: 'OBV shows if smart money is buying (accumulation) or selling (distribution) - follow the whales!'
  },
  {
    question: 'For your trading bot, how can you use OBV?',
    options: ['Ignore it', 'Confirm trends and spot divergences for better entries', 'Only visual decoration', 'Disable it'],
    correct: 1,
    explanation: 'Tell your bot to check OBV - trade with the flow when OBV confirms, avoid when it diverges!'
  }
]

export const ichimokuQuestions: Question[] = [
  {
    question: 'What does Ichimoku mean in Japanese?',
    options: ['"Fast profit"', '"One glance equilibrium chart"', '"Magic indicator"', '"Cloudy day"'],
    correct: 1,
    explanation: 'Ichimoku = "One glance" - you can see everything at once! Support, resistance, momentum, all in one!'
  },
  {
    question: 'How many lines does Ichimoku have?',
    options: ['1', '3', '5 lines + cloud', '10'],
    correct: 2,
    explanation: 'Ichimoku has 5 lines plus "the cloud" (Kumo) - it looks complex but it\'s just showing multiple timeframes!'
  },
  {
    question: 'What is "the cloud" (Kumo) in Ichimoku?',
    options: ['Weather forecast', 'Area showing future support/resistance', 'Volume indicator', 'Error on chart'],
    correct: 1,
    explanation: 'The cloud shows future support and resistance zones - it\'s like seeing the future battlefield!'
  },
  {
    question: 'When price is ABOVE the cloud, what does it mean?',
    options: ['Bearish trend', 'Bullish trend - sky is clear for going up!', 'Sideways', 'Nothing'],
    correct: 1,
    explanation: 'Price above cloud = bullish! The cloud acts as support - it\'s like flying above the clouds on a sunny day!'
  },
  {
    question: 'When price is BELOW the cloud, what does it mean?',
    options: ['Bullish trend', 'Bearish trend - storm clouds overhead', 'Neutral', 'Buy signal'],
    correct: 1,
    explanation: 'Price below cloud = bearish! The cloud acts as resistance - it\'s like storm clouds blocking the way up!'
  },
  {
    question: 'What does it mean when the cloud is GREEN?',
    options: ['Bearish', 'Bullish - uptrend likely', 'Neutral', 'Market closed'],
    correct: 1,
    explanation: 'Green cloud = bullish! It means the fast line is above the slow line - bulls are in control!'
  },
  {
    question: 'What does it mean when the cloud is RED?',
    options: ['Bullish', 'Bearish - downtrend likely', 'Nothing', 'Buy signal'],
    correct: 1,
    explanation: 'Red cloud = bearish! Fast line below slow line - bears are in control, watch out!'
  },
  {
    question: 'What is a "Kumo twist"?',
    options: ['A dance move', 'When cloud changes color - trend change!', 'When you twist your ankle', 'Chart error'],
    correct: 1,
    explanation: 'Kumo twist = cloud changes color from red to green (or vice versa) - trend might be changing!'
  },
  {
    question: 'Where is the Ichimoku most popular?',
    options: ['Only USA', 'Japan - it was invented there!', 'Only Europe', 'Nowhere'],
    correct: 1,
    explanation: 'Ichimoku was created by a Japanese journalist in the 1960s - it\'s super popular in Japan!'
  },
  {
    question: 'For your trading bot, what\'s the simplest Ichimoku strategy?',
    options: ['Ignore it - too complex', 'Buy when price crosses above cloud, sell when below', 'Use all 5 lines at once', 'Random trading'],
    correct: 1,
    explanation: 'Keep it simple! Tell your bot: buy when price crosses above the green cloud, sell when it drops below!'
  }
]

export const vwapQuestions: Question[] = [
  {
    question: 'What does VWAP stand for?',
    options: ['Very Weird Auto Pilot', 'Volume Weighted Average Price', 'Volatile Wave Action Pattern', 'Virtual Wealth Application'],
    correct: 1,
    explanation: 'VWAP = Volume Weighted Average Price. It\'s like an average price, but gives more weight to high-volume areas!'
  },
  {
    question: 'What makes VWAP different from a regular Moving Average?',
    options: ['Nothing', 'VWAP factors in VOLUME - high volume prices matter more!', 'VWAP is slower', 'VWAP is random'],
    correct: 1,
    explanation: 'VWAP is smarter! It weighs prices by volume - prices with lots of trading activity count more!'
  },
  {
    question: 'When does VWAP reset?',
    options: ['Never', 'Every trading day (daily VWAP)', 'Every hour', 'Every month'],
    correct: 1,
    explanation: 'VWAP resets at the start of each trading day - it\'s the average price for TODAY based on volume!'
  },
  {
    question: 'Who uses VWAP the most?',
    options: ['Only beginners', 'Institutional traders and algorithms', 'Nobody', 'Only retail traders'],
    correct: 1,
    explanation: 'Big players (banks, funds, bots) love VWAP - it helps them get fair average prices when buying/selling big!'
  },
  {
    question: 'When price is ABOVE VWAP, what does it suggest?',
    options: ['Bearish', 'Bullish - buyers in control today', 'Nothing', 'Market closed'],
    correct: 1,
    explanation: 'Price above VWAP = bullish! Most of today\'s action is above the average - buyers are winning!'
  },
  {
    question: 'When price is BELOW VWAP, what does it suggest?',
    options: ['Bullish', 'Bearish - sellers in control today', 'Neutral', 'Buy signal'],
    correct: 1,
    explanation: 'Price below VWAP = bearish! Most trading is below average - sellers are dominating today!'
  },
  {
    question: 'Can VWAP act as support or resistance?',
    options: ['Never', 'Yes! Price often bounces off VWAP like a trampoline', 'Only resistance', 'Only support'],
    correct: 1,
    explanation: 'VWAP is magnetic! Price often bounces off it because that\'s where institutions and bots are trading!'
  },
  {
    question: 'What is a good VWAP strategy for intraday trading?',
    options: ['Ignore VWAP', 'Buy when price dips to VWAP in an uptrend', 'Only trade below VWAP', 'Trade randomly'],
    correct: 1,
    explanation: 'In an uptrend, buy when price pulls back to VWAP - it\'s like buying at the fair average price!'
  },
  {
    question: 'Does VWAP work for long-term investing?',
    options: ['Yes, best for long-term', 'No - VWAP is for day trading and short-term', 'Maybe', 'Only for Bitcoin'],
    correct: 1,
    explanation: 'VWAP resets daily, so it\'s mainly for day traders and short-term moves - not for long-term holders!'
  },
  {
    question: 'For your trading bot, how can you use VWAP?',
    options: ['Delete it', 'Use VWAP as a dynamic support/resistance for entries and exits', 'Only visual', 'Never use it'],
    correct: 1,
    explanation: 'Tell your bot to use VWAP as a key level - buy near VWAP in uptrends, sell near VWAP in downtrends!'
  }
]

export const basicCandlesQuestions: Question[] = [
  {
    question: 'What does a single candlestick show you?',
    options: ['Only the closing price', 'Open, high, low, and close prices for a period', 'Just volume', 'Nothing useful'],
    correct: 1,
    explanation: 'Each candle is like a story of a battle - it shows where price started (open), how high it went (high), how low it dropped (low), and where it finished (close)!'
  },
  {
    question: 'What color is a bullish (up) candle usually?',
    options: ['Red', 'Green or white', 'Blue', 'Yellow'],
    correct: 1,
    explanation: 'Green/white candles = buyers won the battle! Price closed higher than it opened - bulls are in control!'
  },
  {
    question: 'What does a Doji candle look like?',
    options: ['Long body with small wicks', 'Almost no body - open and close are nearly the same', 'Only red candles', 'No wicks at all'],
    correct: 1,
    explanation: 'Doji looks like a cross or plus sign - buyers and sellers fought to a tie! Nobody won, which means indecision.'
  },
  {
    question: 'What does a Hammer candle signal?',
    options: ['Bullish reversal - price might go up!', 'Bearish reversal', 'Nothing special', 'Market is closed'],
    correct: 0,
    explanation: 'Hammer = buyers hammered the sellers back up! Long lower wick shows sellers tried to push down but buyers won - reversal coming!'
  },
  {
    question: 'What does a Shooting Star candle signal?',
    options: ['Bullish', 'Bearish reversal - price might drop!', 'Neutral', 'Buy signal'],
    correct: 1,
    explanation: 'Shooting Star = buyers shot up but got rejected! Long upper wick shows buyers tried but sellers pushed it back down - watch out!'
  },
  {
    question: 'What is a Bullish Engulfing pattern?',
    options: ['One small candle', 'Big green candle swallows previous red candle - bullish!', 'Two red candles', 'Random candles'],
    correct: 1,
    explanation: 'Bullish Engulfing = big green candle completely eats the previous red one! Buyers took total control - strong buy signal!'
  },
  {
    question: 'What is a Bearish Engulfing pattern?',
    options: ['Big red candle swallows previous green candle - bearish!', 'Two green candles', 'Nothing special', 'Buy signal'],
    correct: 0,
    explanation: 'Bearish Engulfing = big red candle devours the previous green one! Sellers took over - warning sign!'
  },
  {
    question: 'What do long wicks (shadows) on a candle tell you?',
    options: ['Nothing', 'Strong rejection at those levels - price was pushed back', 'Guaranteed profit', 'Market is broken'],
    correct: 1,
    explanation: 'Long wicks = battles were fought there! The wick shows price went there but got rejected and pushed back - resistance or support!'
  },
  {
    question: 'What does a long green candle with no wicks mean?',
    options: ['Weak buying', 'Strong buying - buyers dominated completely!', 'Bearish signal', 'Nothing'],
    correct: 1,
    explanation: 'No wicks + green = buyers totally dominated! No resistance, no fights - just pure buying power all the way up!'
  },
  {
    question: 'For your trading bot, what\'s the best candlestick reversal pattern?',
    options: ['Random candles', 'Hammer at support or Shooting Star at resistance', 'Single Doji only', 'Only red candles'],
    correct: 1,
    explanation: 'Tell your bot to watch for Hammers at support (buy!) and Shooting Stars at resistance (sell!) - these are powerful reversal signals!'
  }
]

export const supportResistanceQuestions: Question[] = [
  {
    question: 'What is a Support level?',
    options: ['Where price always goes up', 'A price floor where buyers step in and stop the drop', 'The highest price', 'Nothing special'],
    correct: 1,
    explanation: 'Support = invisible floor! It\'s where buyers think "good deal!" and start buying, stopping price from falling further!'
  },
  {
    question: 'What is a Resistance level?',
    options: ['A price ceiling where sellers step in and stop the rise', 'The lowest price', 'Support level', 'Random price'],
    correct: 0,
    explanation: 'Resistance = invisible ceiling! It\'s where sellers think "too expensive!" and start selling, stopping price from rising!'
  },
  {
    question: 'What happens when price breaks ABOVE resistance?',
    options: ['Nothing', 'It often becomes new support - bullish breakout!', 'Price will crash', 'Market closes'],
    correct: 1,
    explanation: 'When resistance breaks, it flips to become support! Like climbing over a wall - the wall now protects you from below!'
  },
  {
    question: 'What happens when price breaks BELOW support?',
    options: ['It often becomes new resistance - bearish breakdown!', 'Price will moon', 'Nothing changes', 'Buy more'],
    correct: 0,
    explanation: 'When support breaks, it flips to become resistance! Like falling through a floor - now that floor is above you as a ceiling!'
  },
  {
    question: 'How do you identify a strong support/resistance level?',
    options: ['Random guess', 'Look for price levels that were tested multiple times', 'Only at round numbers', 'Can\'t identify them'],
    correct: 1,
    explanation: 'The more times price bounces off a level, the stronger it is! Like a concrete wall that\'s been tested many times - it\'s proven strong!'
  },
  {
    question: 'What is a "breakout"?',
    options: ['When you break your computer', 'When price breaks through support or resistance with strong momentum', 'Normal price movement', 'Market crash'],
    correct: 1,
    explanation: 'Breakout = price smashes through a key level! Like breaking through a wall - often leads to big moves!'
  },
  {
    question: 'What is a "false breakout" (fakeout)?',
    options: ['Price breaks a level but quickly reverses back - trap!', 'Real breakout', 'Normal trading', 'Always profitable'],
    correct: 0,
    explanation: 'False breakout = trap! Price fakes breaking through but snaps back - it\'s like a trick to fool traders!'
  },
  {
    question: 'What is a trend line?',
    options: ['Random diagonal line', 'Line connecting swing lows (uptrend) or swing highs (downtrend)', 'Horizontal line only', 'Doesn\'t exist'],
    correct: 1,
    explanation: 'Trend line = diagonal road showing the trend! Connect the lows in uptrend or highs in downtrend - price rides along it!'
  },
  {
    question: 'What happens when price breaks a rising trend line?',
    options: ['Keeps going up forever', 'Warning - uptrend might be ending!', 'Nothing', 'Buy signal'],
    correct: 1,
    explanation: 'Breaking the trend line = warning! It\'s like falling off the road - the uptrend might be over, watch out!'
  },
  {
    question: 'For your trading bot, what\'s a good support/resistance strategy?',
    options: ['Ignore all levels', 'Buy at support, sell at resistance, or trade breakouts', 'Random trading', 'Only trade one level'],
    correct: 1,
    explanation: 'Tell your bot to buy near support (cheap!), sell near resistance (expensive!), or trade breakouts when levels break with volume!'
  }
]

export const tradingTechniquesQuestions: Question[] = [
  {
    question: 'What does "going LONG" mean in trading?',
    options: ['Holding for a long time', 'Buying because you expect price to GO UP', 'Trading all day long', 'Using leverage'],
    correct: 1,
    explanation: 'Going LONG = buying! You profit when price goes UP - like betting the rocket will fly to the moon! 🚀'
  },
  {
    question: 'What does "going SHORT" mean in trading?',
    options: ['Quick trades only', 'Selling because you expect price to GO DOWN', 'Trading with small amounts', 'Short time frame'],
    correct: 1,
    explanation: 'Going SHORT = selling! You profit when price goes DOWN - like betting the rocket will crash! 📉'
  },
  {
    question: 'What is the "entry point"?',
    options: ['The price where you open your trade', 'When you enter the market', 'Your profit target', 'Your stop loss'],
    correct: 0,
    explanation: 'Entry point = the exact price where you BUY (long) or SELL (short) - your starting line! 🏁'
  },
  {
    question: 'What is the "exit point"?',
    options: ['When you close the platform', 'The price where you close your trade to take profit or cut losses', 'When market closes', 'Your entry price'],
    correct: 1,
    explanation: 'Exit point = where you close your trade! Either take your profits (win!) or cut losses (damage control). 🎯'
  },
  {
    question: 'What is a "stop loss"?',
    options: ['A price that automatically closes your trade to prevent huge losses', 'When you manually exit', 'Your profit target', 'Maximum profit'],
    correct: 0,
    explanation: 'Stop loss = your safety net! It automatically closes your trade if price goes against you - prevents disaster! 🛡️'
  },
  {
    question: 'What is a "take profit"?',
    options: ['Manually closing trades', 'A price that automatically closes your trade when you hit your profit target', 'Stop loss level', 'Entry point'],
    correct: 1,
    explanation: 'Take profit = your victory bell! Automatically locks in profits when price reaches your target - secure the bag! 💰'
  },
  {
    question: 'What is the best way to manage risk?',
    options: ['Trade with all your money', 'Only risk 1-2% of your capital per trade', 'Never use stop losses', 'Always use maximum leverage'],
    correct: 1,
    explanation: 'Smart traders only risk 1-2% per trade! That way, even if you lose 10 trades in a row, you still have 80%+ left to fight! 🧠'
  },
  {
    question: 'When should you take a LONG position?',
    options: ['When price is falling fast', 'When you see bullish signals: support holds, uptrend confirmed', 'Randomly', 'When everyone is panicking'],
    correct: 1,
    explanation: 'Go LONG when bulls are winning! Look for: support holding, uptrend, bullish indicators, breakouts UP - stack the odds! 📈'
  },
  {
    question: 'When should you take a SHORT position?',
    options: ['When you see bearish signals: resistance holds, downtrend confirmed', 'When price is pumping', 'Never short', 'Randomly'],
    correct: 0,
    explanation: 'Go SHORT when bears dominate! Look for: resistance holding, downtrend, bearish indicators, breakdowns - ride it down! 📉'
  },
  {
    question: 'What is the GOLDEN RULE for successful trading?',
    options: ['Trade a lot every day', 'Cut losses FAST, let winners RUN', 'Never take profits', 'Use maximum leverage always'],
    correct: 1,
    explanation: 'Cut losses FAST (stay alive!) and let winners RUN (maximize gains)! Small losses, BIG wins = profitable trader! 🏆'
  }
]

export const chartPatternsQuestions: Question[] = [
  {
    question: 'What is a Head and Shoulders pattern?',
    options: ['Body part chart', 'Bearish reversal pattern - left shoulder, head, right shoulder', 'Bullish pattern', 'Random shapes'],
    correct: 1,
    explanation: 'Head & Shoulders = bearish reversal! It looks like a person\'s silhouette - after an uptrend, this signals a likely drop!'
  },
  {
    question: 'What is an Inverse Head and Shoulders pattern?',
    options: ['Bearish pattern', 'Bullish reversal pattern - upside down H&S', 'Nothing special', 'Same as regular H&S'],
    correct: 1,
    explanation: 'Inverse H&S = bullish reversal! It\'s upside down - after a downtrend, this signals price might go up!'
  },
  {
    question: 'What is an Ascending Triangle?',
    options: ['Random triangle', 'Flat top resistance + rising support - usually bullish breakout', 'Always bearish', 'Doesn\'t exist'],
    correct: 1,
    explanation: 'Ascending Triangle = buyers getting stronger! Flat top shows resistance, rising lows show buyers pushing up - likely breaks up!'
  },
  {
    question: 'What is a Descending Triangle?',
    options: ['Flat bottom support + falling resistance - usually bearish breakdown', 'Always bullish', 'Random pattern', 'Nothing special'],
    correct: 0,
    explanation: 'Descending Triangle = sellers getting stronger! Flat bottom shows support, lower highs show sellers pushing down - likely breaks down!'
  },
  {
    question: 'What is a Symmetrical Triangle?',
    options: ['Only bullish', 'Neutral pattern - can break either way, watch volume!', 'Only bearish', 'No meaning'],
    correct: 1,
    explanation: 'Symmetrical Triangle = coiling spring! Price squeezes into smaller range - breakout coming, but could go either way. Watch volume!'
  },
  {
    question: 'What is a Bull Flag pattern?',
    options: ['Bearish pattern', 'Bullish continuation - strong move up, small consolidation, then continues up', 'Random flag', 'End of trend'],
    correct: 1,
    explanation: 'Bull Flag = pit stop during a rally! After a strong move up, price takes a quick break then continues higher - like refueling!'
  },
  {
    question: 'What is a Bear Flag pattern?',
    options: ['Bearish continuation - strong drop, small bounce, then continues down', 'Bullish pattern', 'Nothing', 'Buy signal'],
    correct: 0,
    explanation: 'Bear Flag = brief pause during a selloff! After a strong drop, price bounces a bit then continues falling - stay away!'
  },
  {
    question: 'What is a Double Top pattern?',
    options: ['Bullish', 'Bearish reversal - price hits resistance twice and fails', 'Continuation', 'Random'],
    correct: 1,
    explanation: 'Double Top = price tried twice to break resistance and failed! Like hitting your head on the ceiling twice - time to give up and go down!'
  },
  {
    question: 'What is a Double Bottom pattern?',
    options: ['Bearish', 'Bullish reversal - price hits support twice and bounces', 'Nothing', 'Sell signal'],
    correct: 1,
    explanation: 'Double Bottom = price tested support twice and held! Like bouncing on a trampoline twice - shows support is strong, going up!'
  },
  {
    question: 'For your trading bot, when should it trade chart patterns?',
    options: ['Never', 'Wait for breakout confirmation with volume before entering', 'Enter during pattern formation', 'Random timing'],
    correct: 1,
    explanation: 'Tell your bot to be patient! Wait for the pattern to COMPLETE and break out with strong volume - that\'s when it\'s confirmed!'
  }
]

// Export all question banks
export const examQuestions = {
  'rsi': rsiQuestions,
  'macd': macdQuestions,
  'ma': maQuestions,
  'triple-ma': tripleMaQuestions,
  'bollinger-bands': bollingerBandsQuestions,
  'stochastic': stochasticQuestions,
  'fibonacci': fibonacciQuestions,
  'volume': volumeQuestions,
  'atr': atrQuestions,
  'obv': obvQuestions,
  'ichimoku': ichimokuQuestions,
  'vwap': vwapQuestions,
  'basic-candles': basicCandlesQuestions,
  'support-resistance': supportResistanceQuestions,
  'chart-patterns': chartPatternsQuestions,
  'trading-techniques': tradingTechniquesQuestions
}

export const examTitles = {
  'rsi': 'RSI Exam',
  'macd': 'MACD Exam',
  'ma': 'Moving Average Exam',
  'triple-ma': 'Triple MA Exam',
  'bollinger-bands': 'Bollinger Bands Exam',
  'stochastic': 'Stochastic Exam',
  'fibonacci': 'Fibonacci Exam',
  'volume': 'Volume Analysis Exam',
  'atr': 'ATR Exam',
  'obv': 'OBV Exam',
  'ichimoku': 'Ichimoku Cloud Exam',
  'vwap': 'VWAP Exam',
  'basic-candles': 'Basic Candlesticks Exam',
  'support-resistance': 'Support & Resistance Exam',
  'chart-patterns': 'Chart Patterns Exam',
  'trading-techniques': 'Trading Techniques Exam'
}

export const examIcons = {
  'rsi': '📊',
  'macd': '📈',
  'ma': '📉',
  'triple-ma': '🎯',
  'bollinger-bands': '📐',
  'stochastic': '⚡',
  'fibonacci': '🌀',
  'volume': '📊',
  'atr': '📏',
  'obv': '⚖️',
  'ichimoku': '☁️',
  'vwap': '💎',
  'basic-candles': '🕯️',
  'support-resistance': '🏔️',
  'chart-patterns': '📐',
  'trading-techniques': '⚔️'
}

export const examColors = {
  'rsi': 'from-blue-600 to-cyan-600',
  'macd': 'from-green-600 to-emerald-600',
  'ma': 'from-purple-600 to-pink-600',
  'triple-ma': 'from-orange-600 to-red-600',
  'bollinger-bands': 'from-yellow-600 to-orange-600',
  'stochastic': 'from-indigo-600 to-purple-600',
  'fibonacci': 'from-pink-600 to-rose-600',
  'volume': 'from-cyan-600 to-blue-600',
  'atr': 'from-emerald-600 to-teal-600',
  'obv': 'from-violet-600 to-purple-600',
  'ichimoku': 'from-sky-600 to-indigo-600',
  'vwap': 'from-fuchsia-600 to-pink-600',
  'basic-candles': 'from-amber-600 to-yellow-600',
  'support-resistance': 'from-slate-600 to-gray-600',
  'chart-patterns': 'from-teal-600 to-cyan-600',
  'trading-techniques': 'from-yellow-500 to-orange-500'
}
