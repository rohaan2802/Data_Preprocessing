# Dataset

diabetes_unclean.csv is the table used by [notebooks/02_diabetes_cleaning_and_scaling.ipynb](../notebooks/02_diabetes_cleaning_and_scaling.ipynb). It sits in this folder so the raw file is easy to find; the notebook reads it with the relative path ../data/diabetes_unclean.csv (Jupyter's working directory is the notebook folder).

- **Rows:** 1,009 (plus a header)
- **Columns:** ID, No_Pation, Gender, AGE, Urea, Cr, HbA1c, Chol, TG, HDL, LDL, VLDL, BMI, CLASS
- **Size:** about 51 KB, so it lives in the repository.
- **Missing cells:** 15, all in numeric lab or age columns, each in a different row near the end of the file.
- **Notes I found while inspecting the file:** Gender has two lowercase `f` values next to 437 F and 570 M. CLASS uses Y / N / P, and 14 of those labels have a trailing space (Y  13 times, N  once). ID is not unique (800 distinct values in 1,009 rows). The notebooks do not tidy those categorical issues; they focus on numeric imputation and scaling.

The assignment asked for a dataset of at least 1,000 rows and 4 columns. This file meets that.

Run `python scripts/check_preprocessing.py` from the repository root to reproduce the missingness and category audit. The category counts strip class padding for reporting. The CSV itself stays unchanged.
