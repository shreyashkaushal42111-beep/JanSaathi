using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
namespace JanSaathi.Migrations;
[DbContext(typeof(AppDb)), Migration("20261213010000_ScholarshipWatch")]
public class ScholarshipWatch : Migration {
    protected override void Up(MigrationBuilder m) => m.Sql("CREATE TABLE ScholarshipWatch (Id int PRIMARY KEY, Payload nvarchar(max) NOT NULL); INSERT INTO ScholarshipWatch VALUES (1,'{}');");
    protected override void Down(MigrationBuilder m) => m.Sql("DROP TABLE ScholarshipWatch");
}
