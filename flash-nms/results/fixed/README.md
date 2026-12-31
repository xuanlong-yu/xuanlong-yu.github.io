# Flash-NMS benchmark summaries

Each row describes an aggregate over a workload. See the paper for the evaluation protocol.

- summary.csv reports median latency across pass means in microseconds per image. FLOPs are estimated scalar operations per image. Mean peak heap storage is measured on EPYC in KiB per image. Empty cells indicate unavailable measurements.
- ablation.csv compares hard NMS grid settings on EPYC.
- accuracy.csv reports detection AP on the benchmark workloads.
- lvis.csv reports LVIS AP by workload and layout.
- detectors.csv compares COCO AP before and after NMS at K = 300.
- applications.csv reports application metrics by evaluation split.

- [widths.csv](widths.csv) compares four bin widths on EPYC, Apple M4 and RK3588. The default b is the uniform-spacing estimate. Latency and FLOP changes are relative to b. Each workload uses the median of four pass means, weighted by image count when combined. Times are in µs per image. These independent runs rotate the four widths. Compare against BOE-NMS and OpenCV using the separate five-CPU baseline measurements.
- [score-accuracy.csv](score-accuracy.csv) reports post-NMS mAP, AP50 and AP75 on the original inputs and after applying the indicated score floor (0.01 or 0.08). Deltas are filtered minus original in AP points. The dataset means give each workload equal weight.
- [score-floor.csv](score-floor.csv) compares EPYC and M4 at hard NMS IoU 0.70 and filters FP32 scores before timing. A floor of 0 keeps the full cached input. The filtered condition keeps scores at or above 0.08, matching Linear Soft-NMS. Rows and kept counts are totals over the 18 workloads. Widths use the same convention as widths.csv. Both sweeps report estimated kFLOPs and mean peak heap KiB per image.
- The EPYC grid controls label b as nominal, b/2 as narrow and 2b as wide. Fewer and more change the slot count at b.

The image suffix denotes shifted boxes, tag denotes boxes with class IDs, and class denotes separate class groups. AP values are in percentage points.
