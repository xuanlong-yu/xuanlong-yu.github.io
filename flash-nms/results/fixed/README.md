# Flash-NMS benchmark summaries

Each row describes an aggregate over a workload. See the paper for the evaluation protocol.

- summary.csv reports median latency across pass means in microseconds per image. FLOPs are estimated scalar operations per image. Mean peak heap storage is measured on EPYC in KiB per image. Empty cells indicate unavailable measurements.
- ablation.csv compares hard NMS grid settings on EPYC.
- accuracy.csv reports detection AP on the benchmark workloads.
- lvis.csv reports LVIS AP by workload and layout.
- detectors.csv compares COCO AP before and after NMS at K = 300.
- applications.csv reports application metrics by evaluation split.

The image suffix denotes shifted boxes, tag denotes boxes with class IDs, and class denotes separate class groups. AP values are in percentage points.
