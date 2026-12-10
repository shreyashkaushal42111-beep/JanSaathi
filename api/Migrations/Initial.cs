using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace JanSaathi.Migrations;

[DbContext(typeof(AppDb)), Migration("20261210000000_Initial")]
public class Initial : Migration {
    protected override void Up(MigrationBuilder migration) => migration.Sql("""
        CREATE TABLE Citizens (
          Id int IDENTITY PRIMARY KEY, Email nvarchar(254) NOT NULL, PasswordHash nvarchar(max) NOT NULL,
          IsAdmin bit NOT NULL, Age int NULL, Income int NOT NULL, Category nvarchar(max) NOT NULL,
          Occupation nvarchar(max) NOT NULL, District nvarchar(max) NOT NULL
        );
        CREATE UNIQUE INDEX IX_Citizens_Email ON Citizens(Email);
        CREATE TABLE Grievances (
          Id int IDENTITY PRIMARY KEY, CitizenId int NOT NULL REFERENCES Citizens(Id) ON DELETE CASCADE,
          Subject nvarchar(max) NOT NULL, Details nvarchar(max) NOT NULL, Status nvarchar(max) NOT NULL,
          CreatedUtc datetime2 NOT NULL
        );
        CREATE INDEX IX_Grievances_CitizenId ON Grievances(CitizenId);
        CREATE TABLE Schemes (
          Id int IDENTITY PRIMARY KEY, Name nvarchar(150) NOT NULL, Description nvarchar(1200) NOT NULL,
          MinAge int NOT NULL, MaxAge int NOT NULL, MaxIncome int NULL, Category nvarchar(100) NOT NULL,
          Occupation nvarchar(100) NOT NULL, District nvarchar(100) NOT NULL, Documents nvarchar(1000) NOT NULL,
          NextSteps nvarchar(1000) NOT NULL
        );
        INSERT INTO Schemes (Name,Description,MinAge,MaxAge,MaxIncome,Category,Occupation,District,Documents,NextSteps)
        VALUES
          ('Learning materials','Fictional Uttar Pradesh education example.',16,30,NULL,'','Student','','Sample student ID','Review the demo checklist.'),
          ('Community travel','Fictional Uttar Pradesh transport example.',60,120,NULL,'','','','Sample age declaration','Prepare the sample age declaration.'),
          ('Skills workshop','Fictional Uttar Pradesh training example.',18,120,250000,'','','','Sample income declaration','Read the demo workshop details.'),
          ('District library','Fictional Uttar Pradesh library example.',0,120,NULL,'','','Lucknow','Sample district declaration','Review the sample membership form.'),
          ('Community resources','Fictional Uttar Pradesh community example.',0,120,NULL,'','','','Sample profile summary','Review your saved demo profile.');
        """);
    protected override void Down(MigrationBuilder migration) => migration.Sql("DROP TABLE Grievances; DROP TABLE Schemes; DROP TABLE Citizens;");
}
