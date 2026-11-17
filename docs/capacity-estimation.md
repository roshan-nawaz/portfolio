# Capacity Estimation

## 1. Traffic assumptions
- Daily visitors: 100
- Peak concurrent visitors: 10
- Page views per visitor: 5
- AI adoption: 20%
- AI messages per participating visitor: 5

## 2. Throughput
- Daily page views: 500
- Daily AI requests: 100
- Peak sustained AI RPS: 0.33

## 3. Compute capacity
- Average AI response time: 5 seconds
- Expected concurrent executions: 2
- Maximum simultaneous request burst: 10
- Lambda concurrency limit: 10

## 4. Storage and bandwidth
- Monthly bandwidth: approximately 7.5 GB
- Portfolio content: under 50 MB
- Daily database counter updates: 300

## 5. Architectural decisions
- No dedicated load balancer.
- No database sharding.
- No Redis initially.
- DynamoDB on-demand capacity.
- Lambda for intermittent workloads.

## 6. Validation
Revisit estimates after deployment and load testing.