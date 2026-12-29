/* What every built-in function takes and does. One line each: NAME(arguments) description. [ ] marks an optional argument. */
window.AMIYO_FN_DOCS = `
@Math & Trig
ABS(number) The number without its sign.
ACOS(number) Angle whose cosine is the number, in radians.
ACOSH(number) Inverse hyperbolic cosine.
ACOT(number) Angle whose cotangent is the number, in radians.
ACOTH(number) Inverse hyperbolic cotangent.
ACSC(number) Angle whose cosecant is the number, in radians.
ACSCH(number) Inverse hyperbolic cosecant.
AGGREGATE(function_num, options, range, [k]) Totals a range while skipping errors or hidden rows.
ARABIC(text) Turns a Roman number such as XIV into 14.
ASEC(number) Angle whose secant is the number, in radians.
ASECH(number) Inverse hyperbolic secant.
ASIN(number) Angle whose sine is the number, in radians.
ASINH(number) Inverse hyperbolic sine.
ATAN(number) Angle whose tangent is the number, in radians.
ATAN2(x_num, y_num) Angle of the point x, y in radians.
ATANH(number) Inverse hyperbolic tangent.
BASE(number, radix, [min_length]) Writes a number in another base, such as 2 or 16.
CBRT(number) Cube root.
CEILING(number, significance) Rounds up to a multiple.
CEILING.MATH(number, [significance], [mode]) Rounds up to a multiple; mode changes how negatives round.
CEILING.PRECISE(number, [significance]) Rounds up to a multiple, whatever the sign.
CLAMP(value, min, max) Keeps a value between a lowest and a highest limit.
COMBIN(number, number_chosen) Ways to choose items when the order does not matter.
COMBINA(number, number_chosen) Ways to choose items when repeats are allowed.
COS(number) Cosine of an angle in radians.
COSH(number) Hyperbolic cosine.
COT(number) Cotangent of an angle in radians.
COTH(number) Hyperbolic cotangent.
CSC(number) Cosecant of an angle in radians.
CSCH(number) Hyperbolic cosecant.
DECIMAL(text, radix) Reads text in another base as a normal number.
DEGREES(angle) Turns radians into degrees.
EVEN(number) Rounds away from zero to an even whole number.
EXP(number) e raised to a power.
FACT(number) Factorial: 5 gives 1×2×3×4×5.
FACTDOUBLE(number) Double factorial: 6 gives 6×4×2.
FLOOR(number, significance) Rounds down to a multiple.
FLOOR.MATH(number, [significance], [mode]) Rounds down to a multiple; mode changes how negatives round.
FLOOR.PRECISE(number, [significance]) Rounds down to a multiple, whatever the sign.
GCD(number1, [number2], …) Largest whole number that divides them all.
HYPOT(number1, [number2], …) Square root of the sum of the squares.
INT(number) Rounds down to a whole number.
ISO.CEILING(number, [significance]) Rounds up to a multiple, whatever the sign.
LCM(number1, [number2], …) Smallest number that all of them divide.
LERP(start, end, amount) A point between two values; 0.5 is halfway.
LN(number) Natural logarithm.
LOG(number, [base]) Logarithm; the base is 10 if left out.
LOG10(number) Logarithm with base 10.
MDETERM(array) Determinant of a square matrix.
MINVERSE(array) Inverse of a square matrix.
MMULT(array1, array2) Matrix product of two ranges.
MOD(number, divisor) What is left after a division.
MROUND(number, multiple) Rounds to the nearest multiple.
MULTINOMIAL(number1, [number2], …) Factorial of the sum divided by the product of the factorials.
MUNIT(size) Identity matrix of a given size.
ODD(number) Rounds away from zero to an odd whole number.
PERCENTOF(part, whole) The part as a share of the whole.
PI() The number pi.
POWER(number, power) A number raised to a power.
PRODUCT(number1, [number2], …) Multiplies all the numbers.
QUOTIENT(numerator, denominator) Whole part of a division.
RADIANS(angle) Turns degrees into radians.
RAND() Random number from 0 up to 1. Changes on every calculation.
RANDARRAY([rows], [columns], [min], [max], [whole_number]) A block of random numbers.
RANDBETWEEN(bottom, top) Random whole number between two limits.
ROMAN(number, [form]) Writes a number in Roman numerals.
ROUND(number, num_digits) Rounds to a number of decimals.
ROUNDDOWN(number, num_digits) Rounds toward zero.
ROUNDUP(number, num_digits) Rounds away from zero.
SEC(number) Secant of an angle in radians.
SECH(number) Hyperbolic secant.
SEQUENCE(rows, [columns], [start], [step]) A list of numbers with equal steps.
SERIESSUM(x, n, m, coefficients) Sum of a power series.
SIGN(number) 1 for a positive number, -1 for a negative one, 0 for zero.
SIN(number) Sine of an angle in radians.
SINH(number) Hyperbolic sine.
SQRT(number) Square root.
SQRTPI(number) Square root of the number times pi.
SUBTOTAL(function_num, range1, [range2], …) Total that skips other subtotals; 9 sums, 1 averages, 103 counts visible cells.
SUM(number1, [number2], …) Adds all the numbers.
SUMIF(range, criteria, [sum_range]) Adds the cells that meet one condition.
SUMIFS(sum_range, criteria_range1, criteria1, …) Adds the cells that meet every condition.
SUMPRODUCT(array1, [array2], …) Multiplies matching cells and adds the results.
SUMSQ(number1, [number2], …) Sum of the squares.
SUMX2MY2(array_x, array_y) Sum of x² − y² for each pair.
SUMX2PY2(array_x, array_y) Sum of x² + y² for each pair.
SUMXMY2(array_x, array_y) Sum of (x − y)² for each pair.
TAN(number) Tangent of an angle in radians.
TANH(number) Hyperbolic tangent.
TRACE(array) Sum of the main diagonal of a square matrix.
TRUNC(number, [num_digits]) Cuts off decimals without rounding.
@Statistical
AVEDEV(number1, [number2], …) Average distance from the mean.
AVERAGE(number1, [number2], …) Average of the numbers.
AVERAGEA(value1, [value2], …) Average that counts text as 0 and TRUE as 1.
AVERAGEIF(range, criteria, [average_range]) Average of the cells that meet one condition.
AVERAGEIFS(average_range, criteria_range1, criteria1, …) Average of the cells that meet every condition.
BETA.DIST(x, alpha, beta, cumulative, [A], [B]) Beta distribution.
BETA.INV(probability, alpha, beta, [A], [B]) Value of x for a beta probability.
BETAINV(probability, alpha, beta, [A], [B]) Older name of BETA.INV.
BINOM.DIST(successes, trials, probability, cumulative) Chance of a number of successes.
BINOM.DIST.RANGE(trials, probability, successes, [successes2]) Chance that the successes lie in a range.
BINOM.INV(trials, probability, alpha) Smallest count whose cumulative chance reaches alpha.
CHIDIST(x, deg_freedom) Older name of CHISQ.DIST.RT.
CHIINV(probability, deg_freedom) Older name of CHISQ.INV.RT.
CHISQ.DIST(x, deg_freedom, cumulative) Chi-squared distribution.
CHISQ.DIST.RT(x, deg_freedom) Right tail of the chi-squared distribution.
CHISQ.INV(probability, deg_freedom) Value for a left-tail chi-squared probability.
CHISQ.INV.RT(probability, deg_freedom) Value for a right-tail chi-squared probability.
CHISQ.TEST(actual_range, expected_range) Chance that counts match what was expected.
CHITEST(actual_range, expected_range) Older name of CHISQ.TEST.
CONFIDENCE(alpha, standard_dev, size) Older name of CONFIDENCE.NORM.
CONFIDENCE.NORM(alpha, standard_dev, size) Margin of error from a normal distribution.
CONFIDENCE.T(alpha, standard_dev, size) Margin of error from Student's t.
CORREL(array1, array2) Correlation of two lists, from -1 to 1.
COUNT(value1, [value2], …) Counts the cells that hold numbers.
COUNTA(value1, [value2], …) Counts the cells that are not empty.
COUNTBLANK(range) Counts the empty cells.
COUNTIF(range, criteria) Counts the cells that meet one condition.
COUNTIFS(criteria_range1, criteria1, …) Counts the rows that meet every condition.
COUNTUNIQUE(value1, [value2], …) Counts the different values.
COVAR(array1, array2) Older name of COVARIANCE.P.
COVARIANCE(array1, array2) How two lists change together.
COVARIANCE.P(array1, array2) Covariance of a whole population.
COVARIANCE.S(array1, array2) Covariance of a sample.
CRITBINOM(trials, probability, alpha) Older name of BINOM.INV.
DEVSQ(number1, [number2], …) Sum of squared distances from the mean.
EXPON.DIST(x, lambda, cumulative) Exponential distribution.
F.DIST(x, deg_freedom1, deg_freedom2, cumulative) F distribution.
F.DIST.RT(x, deg_freedom1, deg_freedom2) Right tail of the F distribution.
F.INV(probability, deg_freedom1, deg_freedom2) Value for a left-tail F probability.
F.INV.RT(probability, deg_freedom1, deg_freedom2) Value for a right-tail F probability.
F.TEST(array1, array2) Chance that two lists have the same variance.
FDIST(x, deg_freedom1, deg_freedom2) Older name of F.DIST.RT.
FINV(probability, deg_freedom1, deg_freedom2) Older name of F.INV.RT.
FISHER(x) Fisher transformation of a correlation.
FISHERINV(y) Undoes the Fisher transformation.
FORECAST(x, known_ys, known_xs) Value on the straight line through known points.
FORECAST.ETS(target_date, values, timeline, [seasonality]) Forecast that follows the trend and the season.
FORECAST.ETS.CONFINT(target_date, values, timeline, [confidence], [seasonality]) Margin of error of that forecast.
FORECAST.ETS.SEASONALITY(values, timeline) Length of the season that repeats.
FORECAST.LINEAR(x, known_ys, known_xs) Value on the straight line through known points.
FREQUENCY(data_array, bins_array) How many values fall in each bin.
FTEST(array1, array2) Older name of F.TEST.
GAMMA(x) Gamma function.
GAMMA.DIST(x, alpha, beta, cumulative) Gamma distribution.
GAMMA.INV(probability, alpha, beta) Value for a gamma probability.
GAMMADIST(x, alpha, beta, cumulative) Older name of GAMMA.DIST.
GAMMAINV(probability, alpha, beta) Older name of GAMMA.INV.
GAMMALN(x) Natural logarithm of the gamma function.
GAMMALN.PRECISE(x) Natural logarithm of the gamma function.
GAUSS(z) Chance of lying between the mean and z standard deviations.
GEOMEAN(number1, [number2], …) Geometric mean, for growth rates.
GROWTH(known_ys, [known_xs], [new_xs], [const]) Values on an exponential curve.
HARMEAN(number1, [number2], …) Harmonic mean, for speeds and rates.
HYPGEOM.DIST(sample_s, number_sample, population_s, number_pop, cumulative) Chance when drawing without putting back.
INTERCEPT(known_ys, known_xs) Where the straight line crosses the y axis.
KURT(number1, [number2], …) How heavy the tails of the data are.
LARGE(array, k) The k-th largest value.
LINEST(known_ys, [known_xs], [const], [stats]) Slope and intercept of the best straight line.
LOGEST(known_ys, [known_xs], [const], [stats]) Numbers of the best exponential curve.
LOGNORM.DIST(x, mean, standard_dev, cumulative) Lognormal distribution.
LOGNORM.INV(probability, mean, standard_dev) Value for a lognormal probability.
LOGNORMDIST(x, mean, standard_dev) Older cumulative form of LOGNORM.DIST.
MAX(number1, [number2], …) The largest number.
MAXA(value1, [value2], …) The largest value, with text as 0 and TRUE as 1.
MAXIFS(max_range, criteria_range1, criteria1, …) Largest cell that meets every condition.
MEDIAN(number1, [number2], …) The middle number.
MIN(number1, [number2], …) The smallest number.
MINA(value1, [value2], …) The smallest value, with text as 0 and TRUE as 1.
MINIFS(min_range, criteria_range1, criteria1, …) Smallest cell that meets every condition.
MODE(number1, [number2], …) The number that appears most often.
MODE.MULT(number1, [number2], …) All numbers that appear most often.
MODE.SNGL(number1, [number2], …) The number that appears most often.
NEGBINOM.DIST(failures, successes, probability, cumulative) Chance of a number of failures before the successes.
NORM.DIST(x, mean, standard_dev, cumulative) Normal distribution.
NORM.INV(probability, mean, standard_dev) Value for a normal probability.
NORM.S.DIST(z, cumulative) Standard normal distribution.
NORM.S.INV(probability) z value for a probability.
NORMDIST(x, mean, standard_dev, cumulative) Older name of NORM.DIST.
NORMINV(probability, mean, standard_dev) Older name of NORM.INV.
NORMSDIST(z) Older cumulative form of NORM.S.DIST.
NORMSINV(probability) Older name of NORM.S.INV.
PEARSON(array1, array2) Correlation of two lists, from -1 to 1.
PERCENTILE(array, k) Value below which a share k of the data lies.
PERCENTILE.EXC(array, k) Percentile, without the ends 0 and 1.
PERCENTILE.INC(array, k) Percentile, with the ends 0 and 1.
PERCENTRANK(array, x, [significance]) Rank of a value as a share of the list.
PERCENTRANK.EXC(array, x, [significance]) Rank as a share, without 0 and 1.
PERCENTRANK.INC(array, x, [significance]) Rank as a share, with 0 and 1.
PERMUT(number, number_chosen) Ways to choose items when the order matters.
PERMUTATIONA(number, number_chosen) Ordered ways to choose when repeats are allowed.
PHI(x) Height of the standard normal curve.
POISSON.DIST(x, mean, cumulative) Chance of a number of events.
PROB(x_range, prob_range, lower_limit, [upper_limit]) Chance that a value lies between two limits.
QUARTILE(array, quart) Quarter points of the data; 2 is the median.
QUARTILE.EXC(array, quart) Quarter points, without the ends.
QUARTILE.INC(array, quart) Quarter points, with the ends.
RANK(number, ref, [order]) Place of a number in a list; order 1 ranks from the smallest.
RANK.AVG(number, ref, [order]) Place in a list; equal numbers share the average place.
RANK.EQ(number, ref, [order]) Place in a list; equal numbers share the best place.
RSQ(known_ys, known_xs) How well a straight line fits, from 0 to 1.
SKEW(number1, [number2], …) How lopsided a sample is.
SKEW.P(number1, [number2], …) How lopsided a population is.
SLOPE(known_ys, known_xs) Slope of the best straight line.
SMALL(array, k) The k-th smallest value.
STANDARDIZE(x, mean, standard_dev) How many standard deviations x is from the mean.
STDEV(number1, [number2], …) Standard deviation of a sample.
STDEV.P(number1, [number2], …) Standard deviation of a whole population.
STDEV.S(number1, [number2], …) Standard deviation of a sample.
STDEVA(value1, [value2], …) Sample standard deviation with text as 0.
STDEVP(number1, [number2], …) Older name of STDEV.P.
STDEVPA(value1, [value2], …) Population standard deviation with text as 0.
STEYX(known_ys, known_xs) Typical error of the straight-line fit.
T.DIST(x, deg_freedom, cumulative) Student's t distribution.
T.DIST.2T(x, deg_freedom) Both tails of Student's t.
T.DIST.RT(x, deg_freedom) Right tail of Student's t.
T.INV(probability, deg_freedom) Value for a left-tail t probability.
T.INV.2T(probability, deg_freedom) Value for a two-tail t probability.
T.TEST(array1, array2, tails, type) Chance that two lists have the same mean.
TDIST(x, deg_freedom, tails) Older t distribution with 1 or 2 tails.
TINV(probability, deg_freedom) Older name of T.INV.2T.
TREND(known_ys, [known_xs], [new_xs], [const]) Values on the best straight line.
TRIMMEAN(array, percent) Average without the extreme values.
TTEST(array1, array2, tails, type) Older name of T.TEST.
VAR(number1, [number2], …) Variance of a sample.
VAR.P(number1, [number2], …) Variance of a whole population.
VAR.S(number1, [number2], …) Variance of a sample.
VARA(value1, [value2], …) Sample variance with text as 0.
VARP(number1, [number2], …) Older name of VAR.P.
VARPA(value1, [value2], …) Population variance with text as 0.
WEIBULL(x, alpha, beta, cumulative) Older name of WEIBULL.DIST.
WEIBULL.DIST(x, alpha, beta, cumulative) Weibull distribution, for lifetimes.
Z.TEST(array, x, [sigma]) One-tail chance that the mean is above x.
@Financial
ACCRINT(issue, first_interest, settlement, rate, par, frequency, [basis]) Interest built up on a bond that pays regularly.
ACCRINTM(issue, settlement, rate, par, [basis]) Interest built up on a bond that pays at the end.
AMORDEGRC(cost, date_purchased, first_period, salvage, period, rate, [basis]) French declining depreciation.
AMORLINC(cost, date_purchased, first_period, salvage, period, rate, [basis]) French straight-line depreciation.
COUPDAYBS(settlement, maturity, frequency, [basis]) Days from the last coupon to the purchase.
COUPDAYS(settlement, maturity, frequency, [basis]) Days in the coupon period of the purchase.
COUPDAYSNC(settlement, maturity, frequency, [basis]) Days from the purchase to the next coupon.
COUPNCD(settlement, maturity, frequency, [basis]) Date of the next coupon.
COUPNUM(settlement, maturity, frequency, [basis]) Number of coupons still to come.
COUPPCD(settlement, maturity, frequency, [basis]) Date of the last coupon before the purchase.
CUMIPMT(rate, nper, pv, start_period, end_period, type) Interest paid on a loan between two periods.
CUMPRINC(rate, nper, pv, start_period, end_period, type) Loan paid back between two periods.
DB(cost, salvage, life, period, [month]) Declining-balance depreciation.
DDB(cost, salvage, life, period, [factor]) Double-declining depreciation.
DISC(settlement, maturity, pr, redemption, [basis]) Discount rate of a security.
DOLLARDE(fractional_dollar, fraction) Price in fractions as a decimal.
DOLLARFR(decimal_dollar, fraction) Decimal price in fractions.
DURATION(settlement, maturity, coupon, yld, frequency, [basis]) Macaulay duration of a bond.
EFFECT(nominal_rate, npery) Yearly rate once compounding is counted.
FV(rate, nper, pmt, [pv], [type]) What an investment will be worth.
FVSCHEDULE(principal, schedule) Future value with a different rate each period.
INTRATE(settlement, maturity, investment, redemption, [basis]) Interest rate of a fully invested security.
IPMT(rate, per, nper, pv, [fv], [type]) Interest part of one loan payment.
IRR(values, [guess]) Yearly return of a list of cash flows.
ISPMT(rate, per, nper, pv) Interest of one period on a loan with even repayments.
MDURATION(settlement, maturity, coupon, yld, frequency, [basis]) Modified duration of a bond.
MIRR(values, finance_rate, reinvest_rate) Return with separate rates for borrowing and reinvesting.
NOMINAL(effect_rate, npery) Stated yearly rate behind an effective rate.
NPER(rate, pmt, pv, [fv], [type]) Number of payments needed.
NPV(rate, value1, [value2], …) Worth today of cash flows at the end of each period.
ODDFPRICE(settlement, maturity, issue, first_coupon, rate, yld, redemption, frequency, [basis]) Bond price with an odd first period.
ODDLPRICE(settlement, maturity, last_interest, rate, yld, redemption, frequency, [basis]) Bond price with an odd last period.
ODDLYIELD(settlement, maturity, last_interest, rate, pr, redemption, frequency, [basis]) Bond yield with an odd last period.
PDURATION(rate, pv, fv) Periods needed to reach a value.
PMT(rate, nper, pv, [fv], [type]) Payment of a loan with a constant rate.
PPMT(rate, per, nper, pv, [fv], [type]) Loan part of one payment.
PRICE(settlement, maturity, rate, yld, redemption, frequency, [basis]) Price of a bond per 100.
PRICEDISC(settlement, maturity, discount, redemption, [basis]) Price of a discounted security per 100.
PRICEMAT(settlement, maturity, issue, rate, yld, [basis]) Price of a security that pays interest at the end.
PV(rate, nper, pmt, [fv], [type]) What future payments are worth today.
RATE(nper, pmt, pv, [fv], [type], [guess]) Interest rate per period.
RECEIVED(settlement, maturity, investment, discount, [basis]) Amount paid out at the end.
RRI(nper, pv, fv) Growth rate per period between two values.
SLN(cost, salvage, life) Equal depreciation for each period.
SYD(cost, salvage, life, per) Sum-of-years depreciation.
TBILLEQ(settlement, maturity, discount) Bond-equivalent yield of a Treasury bill.
TBILLPRICE(settlement, maturity, discount) Price of a Treasury bill per 100.
TBILLYIELD(settlement, maturity, pr) Yield of a Treasury bill.
VDB(cost, salvage, life, start_period, end_period, [factor], [no_switch]) Declining depreciation between two periods.
XIRR(values, dates, [guess]) Yearly return of cash flows on any dates.
XNPV(rate, values, dates) Worth today of cash flows on any dates.
YIELD(settlement, maturity, rate, pr, redemption, frequency, [basis]) Yield of a bond.
YIELDDISC(settlement, maturity, pr, redemption, [basis]) Yearly yield of a discounted security.
YIELDMAT(settlement, maturity, issue, rate, pr, [basis]) Yield of a security that pays interest at the end.
@Logical
AND(logical1, [logical2], …) TRUE when every test is TRUE.
BYCOL(array, lambda) Runs a LAMBDA on each column.
BYROW(array, lambda) Runs a LAMBDA on each row.
COALESCE(value1, [value2], …) The first value that is not empty.
FALSE() The value FALSE.
IF(logical_test, value_if_true, [value_if_false]) One value if a test is TRUE, another if not.
IFERROR(value, value_if_error) A replacement when the formula gives an error.
IFNA(value, value_if_na) A replacement when the result is #N/A.
IFS(logical_test1, value1, [logical_test2, value2], …) Value of the first test that is TRUE.
LAMBDA([parameter1], …, calculation) Makes your own function.
LET(name1, value1, …, calculation) Gives names to parts of a formula.
MAKEARRAY(rows, columns, lambda) Fills a block with a LAMBDA of row and column.
MAP(array1, [array2], …, lambda) Runs a LAMBDA on each value.
NOT(logical) Turns TRUE into FALSE and FALSE into TRUE.
OR(logical1, [logical2], …) TRUE when any test is TRUE.
REDUCE(initial_value, array, lambda) Works through a list to one result.
SCAN(initial_value, array, lambda) Like REDUCE, but keeps every step.
SWITCH(expression, value1, result1, [value2, result2], …, [default]) Result that belongs to the matching value.
TRUE() The value TRUE.
XOR(logical1, [logical2], …) TRUE when an odd number of tests are TRUE.
@Text
ARRAYTOTEXT(array, [format]) A whole range as one text.
ASC(text) Wide letters as normal ones.
BAHTTEXT(number) A number in Thai words.
CHAR(number) The character with this code.
CLEAN(text) Removes characters that cannot be printed.
CODE(text) Code of the first character.
CONCAT(text1, [text2], …) Joins texts and ranges.
CONCATENATE(text1, [text2], …) Joins texts; CONCAT also takes ranges.
DBCS(text) Normal letters as wide ones.
DETECTLANGUAGE(text) Guesses the language of a text.
DOLLAR(number, [decimals]) A number as dollar text.
ENCODEURL(text) Makes a text safe for a web address.
EXACT(text1, text2) TRUE when two texts are the same, capitals included.
FIND(find_text, within_text, [start_num]) Position of a text; capitals matter.
FINDB(find_text, within_text, [start_num]) Position counted in bytes.
FIXED(number, [decimals], [no_commas]) A number as text with fixed decimals.
FUZZYMATCH(lookup_value, range, [min_similarity]) Closest text in a list, even with spelling mistakes.
JIS(text) Normal letters as wide ones.
JOIN(delimiter, value1, [value2], …) Joins values with a separator.
LEFT(text, [num_chars]) First characters of a text.
LEFTB(text, [num_bytes]) First characters, counted in bytes.
LEN(text) Number of characters.
LENB(text) Number of bytes.
LEVENSHTEIN(text1, text2) Number of letters to change to get from one text to the other.
LOWER(text) Small letters.
MID(text, start_num, num_chars) Characters from the middle.
MIDB(text, start_num, num_bytes) Characters from the middle, counted in bytes.
NUMBERVALUE(text, [decimal_separator], [group_separator]) Text to number with your own separators.
PHONETIC(reference) Reading aid stored with Japanese text.
PROPER(text) Capital letter at the start of each word.
REGEXEXTRACT(text, pattern) The part of a text that matches a pattern.
REGEXMATCH(text, pattern) TRUE when a text matches a pattern.
REGEXREPLACE(text, pattern, replacement) Replaces what matches a pattern.
REGEXTEST(text, pattern) TRUE when a text matches a pattern.
REPLACE(old_text, start_num, num_chars, new_text) Replaces characters at a position.
REPLACEB(old_text, start_num, num_bytes, new_text) Replaces at a position counted in bytes.
REPT(text, number_times) Repeats a text.
REVERSETEXT(text) The text backwards.
RIGHT(text, [num_chars]) Last characters of a text.
RIGHTB(text, [num_bytes]) Last characters, counted in bytes.
SEARCH(find_text, within_text, [start_num]) Position of a text; capitals do not matter.
SEARCHB(find_text, within_text, [start_num]) The same, counted in bytes.
SIMILARITY(text1, text2) How alike two texts are.
SPLIT(text, delimiter) Splits a text into cells.
SUBSTITUTE(text, old_text, new_text, [instance_num]) Replaces one text with another.
T(value) The value if it is text, otherwise nothing.
TEXT(value, format_text) A number as text in a format such as "0.00".
TEXTAFTER(text, delimiter, [instance_num]) The text after a separator.
TEXTBEFORE(text, delimiter, [instance_num]) The text before a separator.
TEXTJOIN(delimiter, ignore_empty, text1, [text2], …) Joins texts with a separator.
TEXTSPLIT(text, col_delimiter, [row_delimiter]) Splits a text into columns and rows.
TRIM(text) Removes extra spaces.
UNICHAR(number) The Unicode character with this number.
UNICODE(text) Unicode number of the first character.
UPPER(text) Capital letters.
VALUE(text) Text to number.
VALUETOTEXT(value, [format]) Any value as text.
@Date & Time
DATE(year, month, day) Makes a date.
DATEDIF(start_date, end_date, unit) Time between two dates; "Y" years, "M" months, "D" days.
DATEVALUE(date_text) Text to date.
DAY(date) Day of the month.
DAYS(end_date, start_date) Days between two dates.
DAYS360(start_date, end_date, [method]) Days between dates in a year of 360 days.
EDATE(start_date, months) The same day some months later.
EOMONTH(start_date, months) Last day of a month.
EPOCHTODATE(timestamp, [unit]) Unix time to a date.
HOUR(time) Hour of a time.
ISOWEEKNUM(date) Week number in the ISO system.
MINUTE(time) Minute of a time.
MONTH(date) Month number of a date.
NETWORKDAYS(start_date, end_date, [holidays]) Working days between two dates.
NETWORKDAYS.INTL(start_date, end_date, [weekend], [holidays]) Working days with your own weekend.
NOW() Date and time now.
SECOND(time) Second of a time.
TIME(hour, minute, second) Makes a time.
TIMEVALUE(time_text) Text to time.
TO_DATE(value) A number as a date.
TODAY() Today's date.
WEEKDAY(date, [return_type]) Day of the week; 1 is Sunday, or Monday with type 2.
WEEKNUM(date, [return_type]) Week number in the year.
WORKDAY(start_date, days, [holidays]) Date some working days later.
WORKDAY.INTL(start_date, days, [weekend], [holidays]) The same with your own weekend.
YEAR(date) Year of a date.
YEARFRAC(start_date, end_date, [basis]) Time between two dates in years.
@Lookup & Array
ADDRESS(row_num, column_num, [abs_num], [a1], [sheet_text]) A cell address as text.
AREAS(reference) Number of separate areas in a reference.
CHOOSE(index_num, value1, [value2], …) Picks a value by its place in the list.
CHOOSECOLS(array, col_num1, [col_num2], …) Only some columns.
CHOOSEROWS(array, row_num1, [row_num2], …) Only some rows.
COLUMN([reference]) Column number.
COLUMNS(array) How many columns.
DROP(array, rows, [columns]) Leaves out rows or columns at the start or end.
EXPAND(array, rows, [columns], [pad_with]) Makes a block larger.
FILTER(array, include, [if_empty]) Only the rows that meet a condition.
FLATTEN(array1, [array2], …) Everything in one column.
FORMULATEXT(reference) The formula of a cell as text.
GETPIVOTDATA(data_field, pivot_table, [field1, item1], …) A value from a pivot table.
GROUPBY(row_fields, values, function, [field_headers], [total_depth]) Groups rows and totals them.
HLOOKUP(lookup_value, table_array, row_index_num, [range_lookup]) Looks along the top row and reads a value below.
HSTACK(array1, [array2], …) Puts blocks side by side.
HYPERLINK(link_location, [friendly_name]) A link you can press.
INDEX(array, row_num, [column_num]) The value at a row and column.
INDIRECT(ref_text, [a1]) The cell named by a text.
LOOKUP(lookup_value, lookup_vector, [result_vector]) Looks up in a sorted list.
MATCH(lookup_value, lookup_array, [match_type]) Position of a value; 0 means an exact match.
OFFSET(reference, rows, cols, [height], [width]) A range that starts some cells away.
PIVOTBY(row_fields, col_fields, values, function) A pivot table from one formula.
ROW([reference]) Row number.
ROWS(array) How many rows.
SORT(array, [sort_index], [sort_order], [by_col]) Sorts a range; -1 sorts downward.
SORTBY(array, by_array1, [sort_order1], …) Sorts by other columns.
SORTN(range, [n], [ties_mode], [sort_column], [is_ascending]) The first rows after sorting.
SPARKLINE(data, [options]) A small chart inside the cell.
TAKE(array, rows, [columns]) Rows or columns from the start or end.
TOCOL(array, [ignore], [scan_by_column]) Everything in one column.
TOROW(array, [ignore], [scan_by_column]) Everything in one row.
TRANSPOSE(array) Swaps rows and columns.
TRIMRANGE(range, [trim_rows], [trim_cols]) Leaves out empty edges.
UNIQUE(array, [by_col], [exactly_once]) Every different value once.
VLOOKUP(lookup_value, table_array, col_index_num, [range_lookup]) Looks down the first column and reads a value from the same row. Use FALSE for an exact match.
VSTACK(array1, [array2], …) Puts blocks below each other.
WRAPCOLS(vector, wrap_count, [pad_with]) A list in columns of equal length.
WRAPROWS(vector, wrap_count, [pad_with]) A list in rows of equal length.
XLOOKUP(lookup_value, lookup_array, return_array, [if_not_found], [match_mode], [search_mode]) Finds a value and reads the match from another range.
XMATCH(lookup_value, lookup_array, [match_mode], [search_mode]) Position of a value in a range.
@Information
CELL(info_type, [reference]) Facts about a cell, such as its address.
ERROR.TYPE(error_val) Number of an error type.
INFO(type_text) Facts about the app.
ISBLANK(value) TRUE for an empty cell.
ISDATE(value) TRUE for a date.
ISEMAIL(text) TRUE for a well-formed email address.
ISERR(value) TRUE for any error but #N/A.
ISERROR(value) TRUE for any error.
ISEVEN(number) TRUE for an even number.
ISFORMULA(reference) TRUE when the cell holds a formula.
ISLOGICAL(value) TRUE for TRUE or FALSE.
ISNA(value) TRUE for #N/A.
ISNONTEXT(value) TRUE for anything but text.
ISNUMBER(value) TRUE for a number.
ISODD(number) TRUE for an odd number.
ISOMITTED(argument) TRUE when a LAMBDA argument was left out.
ISREF(value) TRUE for a cell reference.
ISTEXT(value) TRUE for text.
ISURL(text) TRUE for a well-formed web address.
N(value) The value as a number.
NA() The error #N/A, for missing data.
SHEET([value]) Number of a sheet.
SHEETS([reference]) How many sheets.
TYPE(value) Number for the kind of value.
@Engineering
BESSELI(x, n) Modified Bessel function In.
BESSELJ(x, n) Bessel function Jn.
BESSELK(x, n) Modified Bessel function Kn.
BESSELY(x, n) Bessel function Yn.
BIN2DEC(number) Binary to decimal.
BIN2HEX(number, [places]) Binary to hexadecimal.
BIN2OCT(number, [places]) Binary to octal.
BITAND(number1, number2) Bits set in both numbers.
BITLSHIFT(number, shift_amount) Bits moved left.
BITOR(number1, number2) Bits set in either number.
BITRSHIFT(number, shift_amount) Bits moved right.
BITXOR(number1, number2) Bits set in only one number.
COMPLEX(real_num, i_num, [suffix]) Makes a complex number.
CONVERT(number, from_unit, to_unit) Changes units, such as "mi" to "km".
DEC2BIN(number, [places]) Decimal to binary.
DEC2HEX(number, [places]) Decimal to hexadecimal.
DEC2OCT(number, [places]) Decimal to octal.
DELTA(number1, [number2]) 1 when two numbers are equal.
ERF(lower_limit, [upper_limit]) Error function.
ERF.PRECISE(x) Error function from 0 to x.
ERFC(x) 1 minus the error function.
EUROCONVERT(number, source, target) Old euro-area currencies at their fixed rates.
GESTEP(number, [step]) 1 when a number reaches a step.
HEX2BIN(number, [places]) Hexadecimal to binary.
HEX2DEC(number) Hexadecimal to decimal.
HEX2OCT(number, [places]) Hexadecimal to octal.
IMABS(inumber) Size of a complex number.
IMAGINARY(inumber) Imaginary part.
IMARGUMENT(inumber) Angle of a complex number.
IMCONJUGATE(inumber) Complex conjugate.
IMCOS(inumber) Cosine of a complex number.
IMCOSH(inumber) Hyperbolic cosine of a complex number.
IMDIV(inumber1, inumber2) One complex number divided by another.
IMEXP(inumber) e raised to a complex number.
IMLN(inumber) Natural logarithm of a complex number.
IMLOG10(inumber) Base 10 logarithm of a complex number.
IMLOG2(inumber) Base 2 logarithm of a complex number.
IMPOWER(inumber, number) A complex number raised to a power.
IMPRODUCT(inumber1, [inumber2], …) Product of complex numbers.
IMREAL(inumber) Real part.
IMSIN(inumber) Sine of a complex number.
IMSINH(inumber) Hyperbolic sine of a complex number.
IMSQRT(inumber) Square root of a complex number.
IMSUB(inumber1, inumber2) Difference of two complex numbers.
IMSUM(inumber1, [inumber2], …) Sum of complex numbers.
IMTAN(inumber) Tangent of a complex number.
OCT2BIN(number, [places]) Octal to binary.
OCT2DEC(number) Octal to decimal.
OCT2HEX(number, [places]) Octal to hexadecimal.
@Database
DAVERAGE(database, field, criteria) Average of the rows that match.
DCOUNT(database, field, criteria) Counts the numbers in the rows that match.
DCOUNTA(database, field, criteria) Counts the filled cells in the rows that match.
DGET(database, field, criteria) The one value that matches.
DMAX(database, field, criteria) Largest value of the rows that match.
DMIN(database, field, criteria) Smallest value of the rows that match.
DPRODUCT(database, field, criteria) Product of the rows that match.
DSTDEV(database, field, criteria) Sample standard deviation of the rows that match.
DSTDEVP(database, field, criteria) Population standard deviation of the rows that match.
DSUM(database, field, criteria) Sum of the rows that match.
DVAR(database, field, criteria) Sample variance of the rows that match.
DVARP(database, field, criteria) Population variance of the rows that match.
QUERY(data, query, [headers]) Selects and sorts rows with a short command.
@Matrix & Signal
AVERAGE.WEIGHTED(values, weights) Average in which some values count more.
CHOLESKY(matrix) Cholesky factor of a symmetric matrix.
CORRELMATRIX(data) Correlation of every column with every other.
EIGENVALUES(matrix) Eigenvalues of a square matrix.
EIGENVECTORS(matrix) Eigenvectors, one in each column.
FFT(values) Fast Fourier transform of a column of values.
GRAMSCHMIDT(matrix) Columns made perpendicular and of length 1.
IFFT(values) Undoes a Fourier transform.
ISSYMMETRIC(matrix) TRUE when a matrix equals its mirror image.
KRON(matrix1, matrix2) Kronecker product.
LU(matrix, [part]) LU factors; part is "L", "U", "P" or "ALL".
MCOND(matrix) Condition number: large means unreliable answers.
MOVINGAVERAGE(values, [size]) Average of the last few values in each row.
MRANK(matrix) Rank of a matrix.
PINV(matrix) Pseudo-inverse of any matrix.
POLYFIT(known_xs, known_ys, [degree]) Coefficients of the best polynomial.
POLYROOTS(coefficients) Where a polynomial is zero.
POLYVAL(coefficients, x) Value of a polynomial.
QR(matrix, [part]) QR factors; part is "Q", "R" or "ALL".
RUNNINGTOTAL(values) Total so far in each row.
SOLVE(matrix, right_side) Solves a set of linear equations.
SVD(matrix, [part]) Singular values, or part "U" or "V".
TRIL(matrix) Lower triangle of a matrix.
TRIU(matrix) Upper triangle of a matrix.
@Web & Data
FILTERXML(xml, xpath) A value out of XML text.
IMAGE(source, [alt_text], [sizing]) A picture inside the cell.
JSON_GET(json_text, path) A value out of JSON text.
CUBEKPIMEMBER(connection, kpi_name, kpi_property) Needs an Excel data cube, so it gives #N/A here.
CUBEMEMBER(connection, member_expression) Needs an Excel data cube, so it gives #N/A here.
CUBEMEMBERPROPERTY(connection, member_expression, property) Needs an Excel data cube, so it gives #N/A here.
CUBERANKEDMEMBER(connection, set_expression, rank) Needs an Excel data cube, so it gives #N/A here.
CUBESET(connection, set_expression) Needs an Excel data cube, so it gives #N/A here.
CUBESETCOUNT(set) Needs an Excel data cube, so it gives #N/A here.
CUBEVALUE(connection, member_expression1, …) Needs an Excel data cube, so it gives #N/A here.
GOOGLEFINANCE(ticker, [attribute]) Needs Google's service, so it gives #N/A here.
IMPORTRANGE(spreadsheet_url, range_string) Needs Google Sheets, so it gives #REF! here.
STOCKHISTORY(stock, start_date, [end_date]) Needs Microsoft's service, so it gives #N/A here.
WEBSERVICE(url) A cell cannot load a web page here, so it gives #N/A.
`;
