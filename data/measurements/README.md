# Measurement data

Counts are unique IP addresses with at least one successful QUIC handshake on UDP/443. IPv4 and IPv6 use different target frames and should not be pooled. The counts are not estimates of national adoption.

| File | Contents |
|---|---|
| `asean_confirmed_by_country.csv` | Eleven ASEAN countries, April and December 2026 rounds |
| `vietnam_confirmed_by_round.csv` | Vietnam, seven rounds from January 2025 to December 2026; blank means not measured |
| `vietnam_confirmed_by_province_2026-04.csv` | Vietnam, April 2026, by 34-province label |

## Sources

Rounds up to August 2026 follow the published paper: https://doi.org/10.1109/TNSM.2026.3761893. Province counts come from the [QUICMap statistics](https://github.com/quic-vn/QUICMap/tree/main/statistics) for the same April round; the paper prints the leading labels in Table XI. Province labels come from a commercial geolocation database and are not verified server locations.

## Comparing December 2026 with earlier rounds

The December 2026 round used a different vantage point and scanner settings. For IPv4, Vietnam, Thailand, Malaysia, the Philippines, Indonesia and Singapore also used a different rule for selecting addresses for handshake attempts. `attempted_ips` is therefore not comparable with April, and differences in `confirmed_ips` may partly reflect the measurement setup.
