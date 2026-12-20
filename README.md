<div align="center">

# Data Preprocessing — Cleaning, Imputation, and Scaling

My **ML for Robotics (CS-4090)** assignment at FAST-NUCES, Spring 2026. Two Jupyter notebooks: a small customer table so I could watch imputation and scaling on a handful of rows, and a 1,009-row diabetes lab file with 15 missing cells that I filled (mean and median) and then standardised with `StandardScaler`.

[![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://github.com/rohaan2802/Data_Preprocessing)
[![pandas](https://img.shields.io/badge/pandas-150458?style=for-the-badge&logo=pandas&logoColor=white)](https://github.com/rohaan2802/Data_Preprocessing)
[![scikit--learn](https://img.shields.io/badge/scikit--learn-F7931E?style=for-the-badge&logo=scikitlearn&logoColor=white)](https://github.com/rohaan2802/Data_Preprocessing)
[![FAST--NUCES](https://img.shields.io/badge/FAST--NUCES-Spring%202026-3b348c?style=for-the-badge)](https://github.com/rohaan2802/Data_Preprocessing)
[![Course](https://img.shields.io/badge/Course-ML%20for%20Robotics-c4295a?style=for-the-badge)](https://github.com/rohaan2802/Data_Preprocessing)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## Live Links

| What | Link |
|------|------|
| Live page | [https://rohaan2802.github.io/Data_Preprocessing/](https://rohaan2802.github.io/Data_Preprocessing/) |
| Repository | [https://github.com/rohaan2802/Data_Preprocessing](https://github.com/rohaan2802/Data_Preprocessing) |
| Download repo (ZIP) | [https://github.com/rohaan2802/Data_Preprocessing/archive/refs/heads/main.zip](https://github.com/rohaan2802/Data_Preprocessing/archive/refs/heads/main.zip) |

The live page is this repository's `index.html`. After these files are pushed and GitHub Pages is turned on (Settings → Pages → Deploy from branch, folder `/` on `main`), [https://rohaan2802.github.io/Data_Preprocessing/](https://rohaan2802.github.io/Data_Preprocessing/) will serve it. That address will 404 until then. The dataset is about 51 KB, so it lives in [`data/`](data/).

---

## Table of Contents

1. [Live Links](#live-links)
2. [Overview](#overview)
3. [What the assignment asked for](#what-the-assignment-asked-for)
4. [The diabetes table](#the-diabetes-table)
5. [What I did — diabetes notebook](#what-i-did--diabetes-notebook)
6. [What I did — customer notebook](#what-i-did--customer-notebook)
7. [Results](#results)
8. [What I take from this](#what-i-take-from-this)
9. [Data Audit and Held-out Evaluation](#data-audit-and-held-out-evaluation)
10. [Folder structure](#folder-structure)
11. [How to run](#how-to-run)
12. [Tech stack](#tech-stack)
13. [Screenshots](#screenshots)
14. [Known limitations](#known-limitations)
15. [License](#license)
16. [Author](#author)

---

## Overview

This is my data-preprocessing assignment for **ML for Robotics (CS-4090)** with Dr. Maryam Iqbal, BCS 8A, Spring 2026, at FAST-NUCES. The brief is a one-page PDF in [`assignment/`](assignment/Assignment_2_ML_for_Robotics_Spring_2026.pdf). The practical half says: take a dataset of at least 1,000 rows and 4 columns, show it, count the missing values, clean them with both the mean and the median, scale the numbers, and display the table before cleaning, after cleaning, and after scaling.

I did that on `diabetes_unclean.csv` (1,009 rows × 14 columns, 15 missing cells) in [`notebooks/02_diabetes_cleaning_and_scaling.ipynb`](notebooks/02_diabetes_cleaning_and_scaling.ipynb). A second notebook, [`notebooks/01_customer_cleaning_and_scaling.ipynb`](notebooks/01_customer_cleaning_and_scaling.ipynb), uses a tiny made-up customer table so I could practise `fillna`, `SimpleImputer`, `StandardScaler`, a train/test split, and a small linear regression that reports MAE and R² at three stages.

The group write-up in [`assignment/Report_22I-2327_22I-2391.pdf`](assignment/Report_22I-2327_22I-2391.pdf) is a joint submission with **Abdulmanan (22I-2391)**. The notebooks in this repo are my local copies.

I re-ran both notebooks on this machine (Windows, Python 3.14.7, pandas 2.3.3, scikit-learn 1.9.1, matplotlib 3.10.9) after moving the files. The numbers below are from that run. They match the outputs that were already stored in the notebooks.

---

## What the assignment asked for

The PDF is headed **Assignment# 01 (CLO-1)**, the filename is *Asg-2*, and the group report says **Assignment 02**. I am going by what is on the page, which is:

- A written question (Q1) about core machine-learning ideas and robotics. That write-up is not in this repository.
- A **Data Preprocessing** practical:
  - **a.** Acquire a dataset with at least 1,000 rows and 4 columns
  - **b.** Display the data
  - **c.** Check missing and NaN values
  - **d.** Clean the data (mean **and** median)
  - **e.** Scale the data
  - **f.** Display it in Python before cleaning, after cleaning, and after scaling

The diabetes notebook covers **a–f**. The customer notebook is extra practice, including a metric comparison that is not required by those six bullets.

---

## The diabetes table

`data/diabetes_unclean.csv` is 1,009 data rows plus a header, about 51 KB. The columns are:

```text
ID, No_Pation, Gender, AGE, Urea, Cr, HbA1c, Chol, TG, HDL, LDL, VLDL, BMI, CLASS
```

They are lab-style fields around a diabetes label: urea, creatinine, glycated haemoglobin, a cholesterol panel, BMI, and `CLASS` with values `Y` / `N` / `P`. The first row is `ID=502`, `No_Pation=17975`, `Gender=F`, `AGE=50`, `Urea=4.7`, `Cr=46`, `HbA1c=4.9`, `Chol=4.2`, `TG=0.9`, `HDL=2.4`, `LDL=1.4`, `VLDL=0.5`, `BMI=24.0`, `CLASS=N`.

What each column actually is:

| Column | What it is | Type / notes |
|--------|------------|--------------|
| `ID` | Record identifier | Numeric, but not unique: 800 distinct values in 1,009 rows (209 duplicate-ID rows). |
| `No_Pation` | Patient file number | Numeric, 961 distinct values. A large ID (max about 7.54×10⁷), not a lab analyte. Dropped before scaling. |
| `Gender` | Sex of the patient | Categorical. M 570, F 437, and lowercase `f` twice. Not cleaned. |
| `AGE` | Age in years | Numeric, 25–79, one missing cell (row 979). Imputed, then dropped rather than scaled. |
| `Urea` | Blood urea | 1 missing. Mean 5.131, median 4.6, max 38.9. |
| `Cr` | Creatinine | 2 missing. Mean 68.973, median 60, max **800**. The most skewed lab column. |
| `HbA1c` | Glycated haemoglobin, the main diabetes marker | 3 missing — the most of any column. Mean 8.284, median 8.0, range 0.9–16. |
| `Chol` | Total cholesterol | 2 missing. Mean 4.864, median 4.8, max 10.3. |
| `TG` | Triglycerides | 2 missing. Mean 2.349, median 2.0, max 13.8. |
| `HDL` | High-density lipoprotein cholesterol | 1 missing. Mean 1.204, median 1.1, max 9.9. |
| `LDL` | Low-density lipoprotein cholesterol | 2 missing. Mean 2.610, median 2.5, max 9.9. |
| `VLDL` | Very-low-density lipoprotein cholesterol | 1 missing. Mean 1.851, median 0.9, max **35**. |
| `BMI` | Body mass index | No missing cells. Mean 29.590, median 30, range 19–47.75. Scaled with the lab columns. |
| `CLASS` | Diabetes label | Y 840, N 102, P 53, plus trailing-space labels `Y ` (13) and `N ` (1). Not cleaned, and not used as a target here. |

**Missing cells (15 in total, each in a different row, mostly near the end of the file):**

| Column | AGE | Urea | Cr | HbA1c | Chol | TG | HDL | LDL | VLDL | ID, No_Pation, Gender, BMI, CLASS |
|--------|-----|------|----|-------|------|----|-----|-----|------|-----------------------------------|
| Missing | 1 | 1 | 2 | 3 | 2 | 2 | 1 | 2 | 1 | 0 |

`df.describe()` on the raw file (non-null counts, so AGE is 1,008, Cr is 1,007, and so on):

|  | count | mean | std | min | 50% | max |
|--|-------|------|-----|-----|-----|-----|
| AGE | 1008 | 53.620 | 8.741 | 25 | 55 | 79 |
| Urea | 1008 | 5.131 | 2.931 | 0.5 | 4.6 | 38.9 |
| Cr | 1007 | 68.973 | 59.813 | 6 | 60 | **800** |
| HbA1c | 1006 | 8.284 | 2.534 | 0.9 | 8.0 | 16 |
| Chol | 1007 | 4.864 | 1.297 | 0 | 4.8 | 10.3 |
| TG | 1007 | 2.349 | 1.397 | 0.3 | 2.0 | 13.8 |
| HDL | 1008 | 1.204 | 0.658 | 0.2 | 1.1 | 9.9 |
| LDL | 1007 | 2.610 | 1.116 | 0.3 | 2.5 | 9.9 |
| VLDL | 1008 | 1.851 | 3.650 | 0.1 | 0.9 | **35** |
| BMI | 1009 | 29.590 | 4.946 | 19 | 30 | 47.75 |

Creatinine at 800 versus a median of 60, and VLDL at 35 versus a median of 0.9, are the two that jumped out at me. There are 17 rows with `Cr > 200` (7 of them over 400) and 44 rows with `VLDL > 10`. That is why, if I had to pick one fill for a later model, I would use the **median** on those columns: the mean is pulled up (Cr mean 68.97 vs median 60; VLDL mean 1.85 vs median 0.9).

Two quality issues the notebooks do **not** clean, which I noticed while looking at the file:

- `Gender` is `M` 570, `F` 437, and lowercase **`f` twice**.
- `CLASS` is `Y` 840, `N` 102, `P` 53, plus trailing-space labels **`Y ` (13)** and **`N ` (1)**. Stripped, that is Y 853, N 103, P 53.
- `ID` is not unique: 800 distinct values in 1,009 rows. `No_Pation` has 961 distinct values.

More on the file itself is in [`data/README.md`](data/README.md).

---

## What I did — diabetes notebook

[`notebooks/02_diabetes_cleaning_and_scaling.ipynb`](notebooks/02_diabetes_cleaning_and_scaling.ipynb) is the assignment pipeline. It runs top to bottom, and this is what each step actually does.

**1. Load and look.** I read `../data/diabetes_unclean.csv` and called `head()` and `describe()`. Shape is 1,009 rows by 14 columns. `describe()` is where the creatinine max of 800 and the VLDL max of 35 first jumped out — next to medians of 60 and 0.9. Counts on those columns are 1,007 and 1,008, because of the missing cells.

**2. Counting missing values.** `df.isnull().sum()` per column, then `df.isnull().sum().sum()` for the total. The total is **15**. The 15 incomplete rows (0-based) are 951, 952, 954, 962, 963, 975, 979, 983, 988, 990, 999, 1001, 1004, 1005 and 1006, clustered near the end of the file. The first 10 rows, which is what the notebook draws as “before cleaning”, happen to be complete. The holes sit later.

**3. Mean versus median imputation.** The brief asked for both, so I kept two copies:

```python
df_Mean   = df.fillna(df.mean(numeric_only=True))
df_Median = df.fillna(df.median(numeric_only=True))
```

`numeric_only=True` leaves Gender and CLASS alone. Both copies print **0** remaining missing values. The fill values that actually went into the 15 holes are in the table below. Creatinine and VLDL are the two where the mean is pulled furthest from the median (differences +8.973 and +0.951). If I had to pick one fill for a later model, I would use the median on those columns. Only the mean-filled frame is passed on to the scaler; the median copy is computed, checked for zeros, and then left aside, which is how the notebook is written.

**4. Outliers, which is why the median looks safer.** Creatinine maxes at **800** against a median of 60 (mean 68.973, std 59.813). There are 17 rows with Cr above 200, and 7 of those are above 400. VLDL maxes at **35** against a median of 0.9 (mean 1.851); 44 rows are above 10. Urea also has a long tail (max 38.9, median 4.6). The mean is a fair fill on a well-behaved column such as Chol (mean 4.864, median 4.8). On Cr and VLDL it is pulled up by those tails, which is the usual reason to prefer the median.

**5. Dropping columns before scaling.** I dropped `ID`, `No_Pation`, `Gender`, `AGE` and `CLASS` from the mean copy. Identifiers and categoricals should not be z-scored. AGE is numeric, but I dropped it here rather than scaling it, so age never enters the feature matrix in this notebook. That leaves nine columns: Urea, Cr, HbA1c, Chol, TG, HDL, LDL, VLDL, BMI.

**6. StandardScaler.** scikit-learn’s `StandardScaler` applies, column by column:

```text
z = (x − μ) / σ
```

μ is the column mean and σ is the *population* standard deviation (sklearn’s default, `ddof=0`), not the sample one. `fit_transform` is called on the whole 1,009-row mean-filled frame — there is no train/test split in the diabetes notebook, so there is no train-only fit to talk about here. The result is wrapped back into a DataFrame and rounded to 4 decimals. The first printed z-score row (Urea to BMI) is:

```text
-0.1472, -0.3847, -1.3384, -0.5125, -1.0382, 1.8187, -1.0859, -0.3704, -1.1307
```

After scaling, every one of those nine columns has a mean on the order of 10⁻¹⁶ and a population standard deviation of 1.0, which is what the formula is supposed to do. The point of this step is that a later distance-based or gradient-based model will not let creatinine (raw scale around 60–800) drown HDL (raw scale around 1).

**7. Displaying the three stages.** A small `plot_table` helper draws the first 10 rows as matplotlib tables: the raw 14-column frame, the 9-column mean-filled frame after the drop, and the same 9 columns as z-scores. That is bullet (f) in the brief. As I noted above, those first 10 raw rows do not contain any of the 15 NaNs.

The fill values themselves (what actually went into the 15 holes):

| Column | Rows (0-based) | Mean fill | Median fill | Difference |
|--------|----------------|-----------|-------------|------------|
| AGE | 979 | 53.620 | 55.0 | −1.380 |
| Urea | 1004 | 5.131 | 4.6 | +0.531 |
| Cr | 963, 1001 | 68.973 | 60.0 | +8.973 |
| HbA1c | 954, 990, 1005 | 8.284 | 8.0 | +0.284 |
| Chol | 962, 983 | 4.864 | 4.8 | +0.064 |
| TG | 951, 988 | 2.349 | 2.0 | +0.349 |
| HDL | 999 | 1.204 | 1.1 | +0.104 |
| LDL | 952, 975 | 2.610 | 2.5 | +0.110 |
| VLDL | 1006 | 1.851 | 0.9 | +0.951 |

---

## What I did — customer notebook

[`notebooks/01_customer_cleaning_and_scaling.ipynb`](notebooks/01_customer_cleaning_and_scaling.ipynb) has three code cells.

**Five customers, mean fill, three coloured tables.** Ages `{25, 30, NaN, 45, 35}`, incomes `{50000, NaN, 60000, 80000, 75000}`, spending scores `{60, 70, 80, NaN, 50}`. Column means are Age 33.75, Income 66,250, SpendingScore 65. After `StandardScaler` the cleaned table is on a z-score scale. The figure is a 1×3 matplotlib table: raw (pink), cleaned (green), scaled (blue).

**Six customers, `SimpleImputer(strategy='mean')`, then a 70/30 split.** The imputer statistics are Age 35, Income 71,000, SpendingScore 70. `train_test_split(..., test_size=0.3, random_state=42)` leaves rows 5, 2, 4, 3 in the train set and rows 0, 1 in the test set. The imputer and the scaler are both fit on the **whole** six-row frame, which leaks test information into μ and σ. That is how the cell is written; I have not quietly changed it. On a real modelling task I would fit both on the training rows only.

**Fifty synthetic customers and a linear regression.** `np.random.seed(42)`, two planted NaNs (`Income` at row 5, `SpendingScore` at row 10), `LinearRegression` on `Age` and `Income` to predict `SpendingScore`, `test_size=0.2`, `random_state=42`. The “before cleaning” path fills both features and the target with **0**. The “after cleaning” path uses column means. The “after scaling” path standardises the already-cleaned features (the whole `X`, again before the split). Because ordinary least squares with an intercept is invariant to that kind of scaling, MAE and R² after scaling are identical to the cleaned row.

---

## Results

**Diabetes missingness:** 15 cells. Mean fill and median fill both reach **0** remaining NaNs on the numeric columns.

**Diabetes scaling:** nine columns (`Urea`, `Cr`, `HbA1c`, `Chol`, `TG`, `HDL`, `LDL`, `VLDL`, `BMI`). Means are on the order of 10⁻¹⁶ and the population standard deviations are 1.0.

**Customer regression** (10 test rows, same seed as the notebook):

| Stage | MAE | R² |
|-------|-----|-----|
| Before Cleaning | **29.779585** | **−0.017902** |
| After Cleaning | **31.184247** | **−0.094195** |
| After Scaling | **31.184247** | **−0.094195** |

MAE goes **up** after a mean fill, and every R² is **below zero**. Age and Income simply do not explain SpendingScore on this 50-row random draw, and filling the target with 0 versus the column mean changes which values land in the test split enough to move the metric. After scaling, the numbers are identical to the cleaned row, as expected for OLS with an intercept. I am leaving that result as it is: cleaning did not help this particular toy model, and scaling did not change it. The explanation block in the same cell is still the point I wanted to record — use MAE and R² for regression, and precision / recall when a false positive or a false negative is the thing you care about.

---

## What I take from this

**The diabetes pipeline does what the brief asked.** A 1,009-row file, 15 holes found and filled two ways, nine lab columns scaled to mean ≈ 0 and std ≈ 1, and three snapshot tables. That covers assignment items (a) through (f).

**Median is the better story on this file.** Both fills reach 0, but Cr and VLDL are skewed. The mean fill for Cr is 68.973 against a median of 60; for VLDL it is 1.851 against 0.9. I would say “median” if asked which one to keep.

**The toy regression is an honest miss.** R² is negative at every stage and MAE gets worse after cleaning. That is not a bug in the metric; the 50-row table has no real relationship, and the “before” path treats the target differently.

**Scaling is not a magic improvement.** For OLS with an intercept, z-scoring the features cannot change MAE or R², and in this notebook it does not. Scaling matters for models that care about distance or step size, which this regression is not.

The caveats that go with those points — leaked scaler fits, the 0-fill on the target, the dropped AGE column, and the bits I did not tidy — are listed under [Known limitations](#known-limitations).

---

## Data Audit and Held-out Evaluation

Run `python scripts/check_preprocessing.py` from the repository root to reproduce the checks. Use `--render-gallery` to regenerate panels 19–24 and their WebP thumbnails.

- **Diabetes CSV.** The audit reproduces the **1,009 rows**, **14 columns** and **15 missing numeric cells**. Mean and median fills leave no numeric gaps. The nine exploratory features have mean near zero and population standard deviation near one after scaling. The audit also counts repeated IDs and label-format differences without changing the input CSV.
- **Customer data.** The archived notebook fits some preprocessing steps before the split and fills an unobserved target. The separate audit excludes that row, uses a fixed **39 train / 10 test** split and fits imputation and scaling inside each training pipeline. Every comparison scores the same observed test targets.

| Customer preprocessing | Test MAE | Test R² |
|---|---:|---:|
| Zero fill | 30.5412 | −0.0333 |
| Training mean | 30.4841 | −0.0210 |
| Training mean and scaling | 30.4841 | −0.0210 |

These results describe one small synthetic holdout. Negative R² indicates poor generalization. With ordinary least squares and an intercept, rescaling the same inputs leaves these predictions effectively unchanged. The diabetes notebook contains no clinical prediction model.

---

## Folder structure

```text
Data_Preprocessing/
├── README.md
├── LICENSE
├── requirements.txt
├── .gitignore
├── .nojekyll
├── index.html                  # GitHub Pages site
├── assets/
│   ├── css/style.css
│   ├── js/main.js
│   ├── favicon.svg
│   ├── og-image.png
│   ├── screenshots/            # 24 shots, all 1400×900
│   └── thumbs/                 # 1280×823 WebP
├── assignment/
│   ├── Assignment_2_ML_for_Robotics_Spring_2026.pdf
│   └── Report_22I-2327_22I-2391.pdf
├── notebooks/
│   ├── 01_customer_cleaning_and_scaling.ipynb
│   └── 02_diabetes_cleaning_and_scaling.ipynb
├── data/
│   ├── diabetes_unclean.csv
│   └── README.md
└── scripts/
    └── check_preprocessing.py
```

---

## How to run

```bash
git clone https://github.com/rohaan2802/Data_Preprocessing.git
cd Data_Preprocessing
pip install -r requirements.txt
jupyter notebook notebooks/02_diabetes_cleaning_and_scaling.ipynb
jupyter notebook notebooks/01_customer_cleaning_and_scaling.ipynb
python scripts/check_preprocessing.py
```

Jupyter's working directory is the folder that contains the notebook, so the diabetes file is read as `../data/diabetes_unclean.csv`. Run the cells from top to bottom. There is no training checkpoint and no extra download.

To preview the Pages site locally, serve the repository root (for example `python -m http.server`) and open `index.html`.

---

## Tech stack

Python 3 and Jupyter. pandas for the tables, numpy for the synthetic customers, matplotlib for the snapshot figures, and scikit-learn for `SimpleImputer`, `StandardScaler`, `train_test_split`, `LinearRegression`, `mean_absolute_error` and `r2_score`. I re-ran both notebooks on Windows 10 with Python 3.14.7, pandas 2.3.3, numpy 2.4.4, matplotlib 3.10.9 and scikit-learn 1.9.1. Python 3.10+ with current versions of those libraries should be enough. There is no extra training checkpoint and no extra download. Dependencies are listed in [`requirements.txt`](requirements.txt).

---

## Screenshots

Every image is 1400×900, shown here at width 900 — the same display width I use in my other course READMEs, which matches GitHub’s content column. The shots themselves are drawn with large type and tight framing so the tables and numbers stay readable at that width.

### 01 · Repository folder structure

<p align="left"><img src="assets/screenshots/01_repository_structure.png" alt="Repository folder structure" width="900"></p>

### 02 · Assignment brief

<p align="left"><img src="assets/screenshots/02_assignment_brief.png" alt="Assignment brief, page 1" width="900"></p>

### 03 · First rows of diabetes_unclean.csv

<p align="left"><img src="assets/screenshots/03_diabetes_raw_preview.png" alt="First rows of the diabetes CSV" width="900"></p>

### 04 · Fifteen missing cells, by column

<p align="left"><img src="assets/screenshots/04_missing_values.png" alt="Fifteen missing cells by column" width="900"></p>

### 05 · Descriptive statistics, with creatinine and VLDL callouts

<p align="left"><img src="assets/screenshots/05_descriptive_stats.png" alt="Descriptive statistics and outliers" width="900"></p>

### 06 · Mean versus median fill, both reaching zero missing values

<p align="left"><img src="assets/screenshots/06_mean_vs_median.png" alt="Mean and median fill values" width="900"></p>

### 07 · First rows after StandardScaler

<p align="left"><img src="assets/screenshots/07_scaled_head.png" alt="First scaled z-score rows" width="900"></p>

### 08 · Before cleaning (first 10 rows)

<p align="left"><img src="assets/screenshots/08_before_cleaning.png" alt="Raw ten-row table before cleaning" width="900"></p>

### 09 · After mean fill (first 10 rows of the nine scaled columns)

<p align="left"><img src="assets/screenshots/09_after_cleaning.png" alt="Ten-row table after mean fill" width="900"></p>

### 10 · After scaling (first 10 rows)

<p align="left"><img src="assets/screenshots/10_after_scaling.png" alt="Ten-row table after scaling" width="900"></p>

### 11 · After scaling, mean ≈ 0 and std ≈ 1

<p align="left"><img src="assets/screenshots/11_scaled_summary.png" alt="Scaled columns with mean near 0 and std near 1" width="900"></p>

### 12 · Gender case and CLASS trailing spaces, which the notebooks do not tidy

<p align="left"><img src="assets/screenshots/12_data_quality.png" alt="Gender case and CLASS trailing spaces" width="900"></p>

### 13 · Five customers: raw, mean-filled, and scaled

<p align="left"><img src="assets/screenshots/13_customer_tables.png" alt="Five customers at three stages" width="900"></p>

### 14 · SimpleImputer and the 70/30 split

<p align="left"><img src="assets/screenshots/14_imputer_and_split.png" alt="SimpleImputer and train/test split" width="900"></p>

### 15 · MAE and R² before cleaning, after cleaning, and after scaling

<p align="left"><img src="assets/screenshots/15_regression_metrics.png" alt="MAE and R-squared at three stages" width="900"></p>

### 16 · Mean and median fill in the diabetes notebook

<p align="left"><img src="assets/screenshots/16_imputation_source.png" alt="Mean and median fillna source" width="900"></p>

### 17 · StandardScaler on the mean-filled lab columns

<p align="left"><img src="assets/screenshots/17_scaler_source.png" alt="StandardScaler source" width="900"></p>

### 18 · Group report title page

<p align="left"><img src="assets/screenshots/18_group_report.png" alt="Group report title page" width="900"></p>


### 19 — Missing numeric cells by column

Counts of missing entries across the numeric columns.

<p align="left"><img src="assets/screenshots/19_missing_cells_by_feature.png" alt="Missing numeric cells by column" width="900"></p>

### 20 — Mean and median fill values

Compare the observed statistics used to fill gaps in each affected column.

<p align="left"><img src="assets/screenshots/20_imputation_statistics.png" alt="Mean and median fill values" width="900"></p>

### 21 — StandardScaler output checks

The nine scaled numeric features have mean near zero and population standard deviation near one.

<p align="left"><img src="assets/screenshots/21_scaling_checks.png" alt="StandardScaler output checks" width="900"></p>

### 22 — Categorical and identifier audit

Class whitespace, gender casing and repeated IDs in the raw data.

<p align="left"><img src="assets/screenshots/22_categorical_audit.png" alt="Categorical and identifier audit" width="900"></p>

### 23 — Customer evaluation split

One missing target is excluded, leaving 39 training and 10 held-out rows.

<p align="left"><img src="assets/screenshots/23_customer_split.png" alt="Customer evaluation split" width="900"></p>

### 24 — Held-out customer regression

Compare three preprocessing choices on one untouched test split.

<p align="left"><img src="assets/screenshots/24_heldout_regression_metrics.png" alt="Held-out customer regression" width="900"></p>

---

## Known limitations

- The written Q1 in the brief (core ML concepts and robotics) is not in this repo. What is here is the preprocessing practical and the group report.
- `Gender` and `CLASS` are not normalised (mixed case, trailing spaces). No classifier is trained on `CLASS`.
- `AGE` is dropped before scaling, so age never enters a later feature matrix in this notebook.
- Only the mean-filled diabetes frame is passed to `StandardScaler`. The median copy is computed and checked for zeros, then left aside.
- In the customer notebook, the scaler (and, in the six-row cell, the imputer) is fit on the full frame before `train_test_split`. That leaks test statistics. I left the cells as I wrote them and am noting it here.
- The “before cleaning” regression fills NaNs with 0, including the target. Combined with a 50-row random table that has no real relationship, MAE gets worse after a mean fill and R² stays negative.
- `Styler.applymap` in that same cell is deprecated in current pandas (`Styler.map`). It still draws the table; it just prints a warning.
- The group report describes a seaborn bar chart of missing values. The notebook I kept here prints the counts and does not import seaborn or draw that bar. The screenshots of missingness are composed from the same `isnull().sum()` numbers the notebook prints.
- The assignment PDF, the filename, and the report disagree on whether this is assignment 01 or 02. The course, instructor, date (11 March 2026) and the six preprocessing bullets are what I followed.

---

## License

This repository is under the [MIT License](LICENSE). The assignment brief and the group report remain course documents. The diabetes CSV is provided here as the file I used for the assignment.

---

## Author

**Mohammad Rohaan** — 22I-2327 · [https://github.com/rohaan2802](https://github.com/rohaan2802)

Group report co-author: **Abdulmanan** — 22I-2391.
