# k6 Load & Stress Test Report

## Test Configuration
- **Script**: `tests/performance/k6-booking.js`
- **Command**: `k6 run tests/performance/k6-booking.js`
- **Target**: `http://localhost:4000`
- **Stages**:
  - `10s` ramp-up to `10` VUs
  - `20s` sustained stress at `25` VUs
  - `10s` ramp-down to `0` VUs
- **Thresholds**:
  - `http_req_failed < 0.05`
  - `http_req_duration p(95) < 1500ms`

## Actual Results
- **Exit Code**: `0`
- **Iterations**: `785` (`19.28/s`)
- **Total Requests**: `1570` (`38.56/s`)
- **Checks Succeeded**: `100.00%` (`1570 out of 1570`)
  - `GET /api/events status 200`: PASS
  - `GET /api/events/search status 200`: PASS
- **HTTP Request Failures**: `0.00%` (`0 out of 1570`)
- **Latency**:
  - `avg`: `84.18ms`
  - `min`: `58.67ms`
  - `med`: `70.13ms`
  - `p(90)`: `119.47ms`
  - `p(95)`: `156.70ms`
  - `max`: `642.10ms`
- **Data Transferred**: `438 kB` received, `139 kB` sent
