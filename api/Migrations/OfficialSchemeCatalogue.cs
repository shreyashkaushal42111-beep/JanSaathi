using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace JanSaathi.Migrations;

[DbContext(typeof(AppDb)), Migration("20261211000000_OfficialSchemeCatalogue")]
public class OfficialSchemeCatalogue : Migration {
    protected override void Up(MigrationBuilder migration) {
        migration.Sql("""
        ALTER TABLE Citizens ADD
          IsUpResident bit NOT NULL CONSTRAINT DF_Citizens_IsUpResident DEFAULT 0,
          IsFemale bit NOT NULL CONSTRAINT DF_Citizens_IsFemale DEFAULT 0,
          IsWidowed bit NOT NULL CONSTRAINT DF_Citizens_IsWidowed DEFAULT 0,
          ChildrenCount int NOT NULL CONSTRAINT DF_Citizens_ChildrenCount DEFAULT 0,
          EducationLevel int NOT NULL CONSTRAINT DF_Citizens_EducationLevel DEFAULT 0,
          HasOtherGovtPension bit NOT NULL CONSTRAINT DF_Citizens_HasOtherGovtPension DEFAULT 0,
          HasOtherLoanSubsidy bit NOT NULL CONSTRAINT DF_Citizens_HasOtherLoanSubsidy DEFAULT 0;

        ALTER TABLE Schemes ADD
          Department nvarchar(150) NOT NULL CONSTRAINT DF_Schemes_Department DEFAULT N'',
          Sector nvarchar(100) NOT NULL CONSTRAINT DF_Schemes_Sector DEFAULT N'',
          Eligibility nvarchar(2000) NOT NULL CONSTRAINT DF_Schemes_Eligibility DEFAULT N'',
          SourceUrl nvarchar(500) NOT NULL CONSTRAINT DF_Schemes_SourceUrl DEFAULT N'',
          ApplyUrl nvarchar(500) NOT NULL CONSTRAINT DF_Schemes_ApplyUrl DEFAULT N'',
          LastVerifiedUtc datetime2 NOT NULL CONSTRAINT DF_Schemes_LastVerifiedUtc DEFAULT '2026-12-10T00:00:00',
          IsSample bit NOT NULL CONSTRAINT DF_Schemes_IsSample DEFAULT 0,
          RequiresUpResident bit NOT NULL CONSTRAINT DF_Schemes_RequiresUpResident DEFAULT 0,
          RequiresFemale bit NOT NULL CONSTRAINT DF_Schemes_RequiresFemale DEFAULT 0,
          RequiresWidowed bit NOT NULL CONSTRAINT DF_Schemes_RequiresWidowed DEFAULT 0,
          MaxChildren int NULL,
          MinEducationLevel int NULL,
          DisallowOtherGovtPension bit NOT NULL CONSTRAINT DF_Schemes_DisallowOtherGovtPension DEFAULT 0,
          DisallowOtherLoanSubsidy bit NOT NULL CONSTRAINT DF_Schemes_DisallowOtherLoanSubsidy DEFAULT 0;
        """);

        migration.Sql("DELETE FROM Schemes;");

        migration.Sql("""
        INSERT INTO Schemes
          (Name, Description, Department, Sector, Eligibility, RequiresUpResident, RequiresFemale, RequiresWidowed, MaxChildren, MinEducationLevel, DisallowOtherGovtPension, DisallowOtherLoanSubsidy, MinAge, MaxAge, MaxIncome, Category, Occupation, District, Documents, NextSteps, SourceUrl, ApplyUrl, LastVerifiedUtc, IsSample)
        VALUES
          (N'Mukhyamantri Kanya Sumangala Yojana',
           N'Six-stage Uttar Pradesh support for a girl child, linked to birth, immunization and school or higher-education milestones.',
           N'Department of Women and Child Development, Uttar Pradesh', N'Women and child',
           N'The published state guidance describes a permanent Uttar Pradesh resident family, annual family income up to ₹3 lakh, ordinarily no more than two girls and two children, with stated twin exceptions. The beneficiary must also meet one of the scheme’s six stage-specific birth, immunization, or education requirements. Confirm the current stage rules with the official portal.',
           1, 1, 0, NULL, NULL, 0, 0, 0, 120, 300000, N'', N'', N'',
           N'Domicile proof; parent, guardian or beneficiary bank account and passbook; Aadhaar for applicant and family members as required by stage; birth certificate number for Stage 1; stage-specific photo, immunization record or admission/education documents.',
           N'Create an account on the official portal, select the applicable stage, and follow its current document checklist. Keep the application acknowledgement for tracking.',
           N'https://mksy.up.gov.in/women_welfare/pdf/MKSY-Citizen-Process.pdf', N'https://mksy.up.gov.in/', '2026-12-10T00:00:00', 0),
          (N'Mukhyamantri Yuva Udyami Vikas Abhiyan (CM-YUVA)',
           N'Uttar Pradesh programme supporting eligible young people who want to set up a small business or enterprise.',
           N'Directorate of Industries and Enterprise Promotion, Uttar Pradesh', N'Employment and business',
           N'The department scheme listing states an age range of 21–40 and minimum Class 8 or recognized training, diploma or degree; its scheme document also states permanent Uttar Pradesh residence. Applicants trained under government schemes may receive preference. Confirm all current loan and subsidy conditions on the department portal.',
           1, 0, 0, NULL, 1, 0, 1, 21, 40, NULL, N'', N'', N'',
           N'Identity and age proof; education or recognized training certificate; project report; caste or disability certificate if applicable. The portal may request additional records.',
           N'Review the current department scheme page, register on the linked application portal, and submit the project and supporting documents requested there.',
           N'https://msme1connect.up.gov.in/scheme-list/-mukhyamantri-yuva-udyami-vikas-abhiyan-yojana-(cm-yuva)', N'https://diupmsme.upsdc.gov.in/', '2026-12-10T00:00:00', 0),
          (N'Widow Pension Scheme (पति की मृत्यु उपरान्त निराश्रित महिला पेंशन)',
           N'Financial assistance for eligible Uttar Pradesh residents after the death of a husband, administered through the state pension portal.',
           N'Department of Women and Child Development, Uttar Pradesh', N'Pension and social security',
           N'The May 2025 government order states that the applicant must be a permanent Uttar Pradesh resident, be at least 18, have a family annual income no greater than ₹2 lakh, and not receive a pension under another central or state scheme.',
           1, 1, 1, NULL, NULL, 1, 0, 18, 120, 200000, N'', N'', N'',
           N'Recent passport-size photo; age proof; tehsil-issued income certificate; husband’s death certificate; Aadhaar or Aadhaar enrolment number; Aadhaar-linked mobile; declaration of no similar government pension. The linked bank account must support DBT.',
           N'Apply on the integrated pension portal yourself or through a Common Service Centre. Keep the enrolment number and original records for verification.',
           N'https://mahilakalyan.up.nic.in/GOupload/bd9e230072025110758.pdf', N'https://sspy-up.gov.in/', '2026-12-10T00:00:00', 0);
        """);
    }

    protected override void Down(MigrationBuilder migration) => migration.Sql("""
        DELETE FROM Schemes;
        ALTER TABLE Schemes DROP CONSTRAINT DF_Schemes_Department, DF_Schemes_Sector, DF_Schemes_Eligibility,
          DF_Schemes_SourceUrl, DF_Schemes_ApplyUrl, DF_Schemes_LastVerifiedUtc, DF_Schemes_IsSample,
          DF_Schemes_RequiresUpResident, DF_Schemes_RequiresFemale, DF_Schemes_RequiresWidowed,
          DF_Schemes_DisallowOtherGovtPension, DF_Schemes_DisallowOtherLoanSubsidy;
        ALTER TABLE Schemes DROP COLUMN Department, Sector, Eligibility, SourceUrl, ApplyUrl, LastVerifiedUtc, IsSample,
          RequiresUpResident, RequiresFemale, RequiresWidowed, MaxChildren, MinEducationLevel,
          DisallowOtherGovtPension, DisallowOtherLoanSubsidy;
        ALTER TABLE Citizens DROP CONSTRAINT DF_Citizens_IsUpResident, DF_Citizens_IsFemale, DF_Citizens_IsWidowed,
          DF_Citizens_ChildrenCount, DF_Citizens_EducationLevel, DF_Citizens_HasOtherGovtPension, DF_Citizens_HasOtherLoanSubsidy;
        ALTER TABLE Citizens DROP COLUMN IsUpResident, IsFemale, IsWidowed, ChildrenCount, EducationLevel, HasOtherGovtPension, HasOtherLoanSubsidy;
        """);
}
