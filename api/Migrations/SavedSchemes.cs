using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace JanSaathi.Migrations;

[DbContext(typeof(AppDb)), Migration("20261211010000_SavedSchemes")]
public class SavedSchemes : Migration {
    protected override void Up(MigrationBuilder migration) => migration.Sql("""
        CREATE TABLE SavedSchemes (
          CitizenId int NOT NULL,
          SchemeId int NOT NULL,
          SavedUtc datetime2 NOT NULL,
          CONSTRAINT PK_SavedSchemes PRIMARY KEY (CitizenId, SchemeId),
          CONSTRAINT FK_SavedSchemes_Citizens_CitizenId FOREIGN KEY (CitizenId) REFERENCES Citizens(Id) ON DELETE CASCADE,
          CONSTRAINT FK_SavedSchemes_Schemes_SchemeId FOREIGN KEY (SchemeId) REFERENCES Schemes(Id) ON DELETE CASCADE
        );
        CREATE INDEX IX_SavedSchemes_SchemeId ON SavedSchemes(SchemeId);
        """);

    protected override void Down(MigrationBuilder migration) => migration.Sql("DROP TABLE SavedSchemes;");
}
