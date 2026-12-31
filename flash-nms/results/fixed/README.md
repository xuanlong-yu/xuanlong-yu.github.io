# Flash-NMS benchmark summaries

Each row describes an aggregate over a workload. See the paper for the evaluation protocol.

- summary.csv reports median latency across pass means in microseconds per image. FLOPs are estimated scalar operations per image. Mean peak heap storage is measured on EPYC in KiB per image. Empty cells indicate unavailable measurements.
- ablation.csv compares hard NMS grid settings on EPYC.
- accuracy.csv reports detection AP on the benchmark workloads.
- lvis.csv reports LVIS AP by workload and layout.
- detectors.csv compares COCO AP before and after NMS at K = 300.
- applications.csv reports application metrics by evaluation split.

- [threshold-width.csv](threshold-width.csv) compares b, b/2, b/4 and 2b on EPYC 7543 at IoU 0.70. A floor of 0 retains the original NMS-Bench predictions. We apply 0.005 and 0.01 before timing and again after each linear score decay. Each workload uses the median of four pass means with rotating width order. Latency (µs), estimated kFLOPs and mean peak heap (KiB) use image weights. Counts are totals. Width changes preserve ordered indices and linear scores within a layout.
- [threshold-accuracy.csv](threshold-accuracy.csv) gives post-NMS AP, AP50 and AP75 in points per workload. The mAP in threshold-width.csv averages the 18 workload APs equally. The evaluator keeps at most 100 detections per image. Without filtering, even zero scores remain eligible for linear selection.
- [ovod-width.csv](ovod-width.csv) uses the same four widths on LVIS minival. The us field measures the NMS call for the selected input. Fixed_AP uses the standard LVIS limits. For YOLOE-v8-S, total_us separately times budget selection from the full predictions, layout preparation, NMS and index mapping. This excludes inference, disk reads and evaluation. sorted_images counts inputs already in descending order. different_top1000 counts images whose first 1,000 outputs differ from Full. These extra fields are empty for YOLOE-26S. Its shifted path times validity checks, coordinate shifts and mask formation. The explicit-ID path takes valid rows as input.
- [widths.csv](widths.csv) compares four bin widths on EPYC, Apple M4 and RK3588. The default b is the uniform-spacing estimate. Latency and FLOP changes are relative to b. Each workload uses the median of four pass means, weighted by image count when combined. Times are in µs per image. These independent runs rotate the four widths. Compare against BOE-NMS and OpenCV using the separate five-CPU baseline measurements.
- [score-accuracy.csv](score-accuracy.csv) reports post-NMS mAP, AP50 and AP75 on the original inputs and after applying the indicated score floor (0.01 or 0.08). Deltas are filtered minus original in AP points. The dataset means give each workload equal weight.
- [score-floor.csv](score-floor.csv) compares EPYC and M4 at hard NMS IoU 0.70 and filters FP32 scores before timing. A floor of 0 keeps the full cached input. The filtered condition keeps scores at or above 0.08, matching Linear Soft-NMS. Rows and kept counts are totals over the 18 workloads. Widths use the same convention as widths.csv. Both sweeps report estimated kFLOPs and mean peak heap KiB per image.
- The EPYC grid controls label b as nominal, b/2 as narrow and 2b as wide. Fewer and more change the slot count at b.

The image suffix denotes shifted boxes, tag denotes boxes with class IDs, and class denotes separate class groups. AP values are in percentage points.
