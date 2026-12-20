"""
Vision Nexus - Phase 1: Dimensional measurement of a metal rod with OpenCV.

How it works
1. Calibration image: a rod of known length (default 24,960 um) is photographed.
   For every pixel column in the region of interest (ROI), we find the first and
   last dark pixel and store  ratio = pixel_distance / known_length.
2. Test image: the same column scan runs on the new photo, and each column's
   pixel distance is divided by that column's ratio to estimate the real length.
3. The error (estimate - known length) is plotted for every column.

Usage
    python dimensional_measurement.py --calib images/reference.jpg --test images/test.jpg
"""

import argparse

import cv2
import matplotlib.pyplot as plt
import numpy as np

# Default ROI and reference values used in the project
START_ROW, END_ROW = 500, 1200
START_COL, END_COL = 1000, 3100
INCREMENT = 1
REFERENCE_LENGTH_UM = 24960  # known rod length in micrometres
THRESHOLD = 100              # grey level used to separate rod (dark) from background


def threshold_image(image_path, show=False):
    """Load an image, convert it to grey and apply a binary threshold."""
    image = cv2.imread(image_path)
    if image is None:
        raise FileNotFoundError(f"Could not read image: {image_path}")

    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    _, thresholded = cv2.threshold(gray, THRESHOLD, 255, cv2.THRESH_BINARY)

    if show:
        plt.figure(figsize=(10, 5))
        plt.imshow(thresholded, cmap="gray")
        plt.title("Thresholded image")
        plt.axis("off")
        plt.show()

    return thresholded


def column_pixel_distance(thresholded, col, start_row, end_row):
    """Distance in pixels between the first and last dark pixel in one column."""
    column = thresholded[start_row:end_row, col]
    dark_rows = np.flatnonzero(column == 0)
    if dark_rows.size == 0:
        return None
    return int(dark_rows[-1] - dark_rows[0] + 1)


def process_image(image_path, start_row=START_ROW, end_row=END_ROW,
                  start_col=START_COL, end_col=END_COL, increment=INCREMENT,
                  ratio_array=None, reference_length=REFERENCE_LENGTH_UM,
                  show=False):
    """
    Calibration mode (ratio_array is None): returns pixel/um ratio per column.
    Measurement mode (ratio_array given):   returns estimated length per column.
    Columns with no dark pixels return NaN so arrays stay aligned.
    """
    thresholded = threshold_image(image_path, show=show)
    values = []

    for i, col in enumerate(range(start_col, end_col, increment)):
        pixel_distance = column_pixel_distance(thresholded, col, start_row, end_row)

        if pixel_distance is None:
            print(f"Column {col}: no dark pixels detected")
            values.append(np.nan)
        elif ratio_array is None:
            values.append(pixel_distance / reference_length)
        else:
            values.append(pixel_distance / ratio_array[i])

    return np.array(values, dtype=float)


def plot_errors(column_indices, errors, reference_length=REFERENCE_LENGTH_UM):
    plt.figure(figsize=(12, 6))
    plt.plot(column_indices, errors, marker="o", linestyle="-", color="crimson")
    plt.axhline(0, color="gray", linestyle="--", linewidth=1)
    plt.title(f"Deviation from Actual Length ({reference_length:,} µm)")
    plt.xlabel("Column Index")
    plt.ylabel("Error (µm)")
    plt.grid(True)
    plt.tight_layout()
    plt.show()


def main():
    parser = argparse.ArgumentParser(description="Rod length measurement with OpenCV")
    parser.add_argument("--calib", required=True, help="Calibration image (rod of known length)")
    parser.add_argument("--test", required=True, help="Image of the rod to measure")
    parser.add_argument("--length", type=float, default=REFERENCE_LENGTH_UM,
                        help="Known length of the calibration rod in micrometres")
    parser.add_argument("--show", action="store_true", help="Show thresholded images")
    args = parser.parse_args()

    ratios = process_image(args.calib, reference_length=args.length, show=args.show)
    estimates = process_image(args.test, ratio_array=ratios, show=args.show)

    errors = estimates - args.length
    columns = list(range(START_COL, END_COL, INCREMENT))

    valid = ~np.isnan(errors)
    print(f"Columns measured : {valid.sum()} / {len(columns)}")
    print(f"Median estimate  : {np.nanmedian(estimates):,.1f} µm")
    print(f"Mean |error|     : {np.nanmean(np.abs(errors)):,.1f} µm")
    print(f"Max  |error|     : {np.nanmax(np.abs(errors)):,.1f} µm")

    plot_errors(columns, errors, args.length)


if __name__ == "__main__":
    main()
